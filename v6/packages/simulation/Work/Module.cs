using Misfits.Core;

namespace Misfits.Work;

/// <summary>Who works where, and what comes of it: goods, Control, lighter wounds.</summary>
public sealed class WorkModule : Module
{
    public static readonly Stat<TheGame, Amount> Manpower = Stat.OfGame<Amount>("Manpower");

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
        to.Stat(Manpower);
        to.Fact<JobGiven>();
        to.Fact<JobLeft>();
        to.Fact<DutyBegan>();
        to.Fact<DutyEnded>();
        to.Condition<ManpowerAtLeast>((reading, asked, _) => reading.ManpowerLimit().Total >= asked.Limit);
        Seating.Add(to);
        Absence.Add(to);
        Housing.Add(to);
    }
}
