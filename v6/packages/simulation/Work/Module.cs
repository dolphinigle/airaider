using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Work;

/// <summary>Who works where, and what comes of it: goods, Control, lighter wounds.</summary>
public sealed class WorkModule : Module
{
    public static readonly Stat<TheGame, Amount> Manpower = Stat.OfGame<Amount>("Manpower");

    /// <summary>What somebody gets done in one building.</summary>
    public static readonly Stat<UnitIn, Amount> UnitWork = new("UnitWork", (reading, of) => [new OneUnit(of.Unit), new AllOf(reading.Unit(of.Unit).Standing), new InBuilding(of.Building), new WholeGame()])
    { Of = Aspect<UnitIn>.By(of => of.Building) };

    /// <summary>How well a building uses the work of its people.</summary>
    public static readonly Stat<Key<BuildingKind>, Share> Effectiveness = new("Effectiveness", OfBuilding);

    /// <summary>How many goods come of the same work: the land.</summary>
    public static readonly Stat<Key<BuildingKind>, Share> GoodsMade = new("GoodsMade", OfBuilding);

    /// <summary>How much of everything it puts out: what happens to it for a while.</summary>
    public static readonly Stat<Key<BuildingKind>, Share> OutputTimes = new("OutputTimes", OfBuilding);

    /// <summary>Once it is known what Morale and Terror carry.</summary>
    public static readonly Step Learn = new("people learn at work", Weeks.LearnAll);

    /// <summary>Once the new week has its number.</summary>
    public static readonly Step EndDuties = new("duties end", Absence.EndAll);

    public override void Add(Registry to)
    {
        to.Says<MakesGoods>();
        to.Says<GivesControl>();
        to.Says<Heals>();
        to.Content<Recipe>("work/recipes");
        to.Numbers<WorkNumbers>("work/numbers");
        ContentRules.Add(to);
        to.Part(WorkState.Seats.Table);
        to.Part(WorkState.Duties.Table);
        to.Part(WorkState.Beds.Table);
        to.Part(WorkState.Paintings.Table);
        to.Part(WorkState.Done.Table);
        to.Part(WorkState.MadeSoFar.Table);
        to.Stat(Manpower);
        to.Stat(UnitWork);
        to.Stat(Effectiveness);
        to.Stat(GoodsMade);
        to.Stat(OutputTimes);
        to.Fact<JobGiven>();
        to.Fact<JobLeft>();
        to.Fact<DutyBegan>();
        to.Fact<DutyEnded>();
        to.Fact<TilePainted>();
        to.Fact<Made>();
        to.Fact<GoodFirstMade>();
        to.Fact<Worked>();
        to.Fact<ToggleStarved>();
        to.Fact<TileStarved>();
        to.Fact<Treated>();
        to.Fact<TreatmentUnpaid>();
        to.Condition<ManpowerAtLeast>((reading, asked, _) => reading.ManpowerLimit().Total >= asked.Limit);
        to.Condition<CompanyTakes>((reading, asked, _) => reading.ManpowerOfCompany() >= asked.AtLeast);
        to.Condition<MadeGood>((reading, asked, _) => reading.MadeInAll(asked.Good) is var made && made > Amount.Zero && made >= (asked.AtLeast ?? Amount.Zero));
        to.Condition<MadeGoodOfTier>((reading, asked, _) => reading.Defs<Good>().Any(good => good.Tier >= asked.Tier && reading.EverMade(good.Key)));
        to.Condition<MadeGoodOutOfAnother>((reading, _, _) => reading.Defs<Recipe>().Any(recipe => recipe.From.Count > 0 && reading.GoodOf(recipe.Makes) is { } good && reading.EverMade(good.Key)));
        Seating.Add(to);
        Absence.Add(to);
        Housing.Add(to);
        Paintings.Add(to);
        Turns.Add(to);
    }

    private static IEnumerable<Whom> OfBuilding(Reading reading, Key<BuildingKind> building) => [new InBuilding(building), new WholeGame()];
}
