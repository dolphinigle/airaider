using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;

namespace Misfits.Work;

/// <summary>Any building that fits reaches it. Neither a building nor a group: any at all.</summary>
public sealed record EffectivenessAtLeast(Share Least) : Condition
{
    public Key<BuildingKind>? Building { get; init; }
    public BuildingGroup? Group { get; init; }
}

/// <summary>What a toggle that is switched on takes for a week, and whether there is enough of it.</summary>
public sealed record ToggleTurn(Key<UpgradeKind> Toggle, Key<Good> Good, Amount Takes, Share Gives, bool Runs);

/// <summary>What a building does in a week, worked out before it is done. The week carries out this and nothing else.</summary>
/// <param name="Work">What counts of its people's work; where goods are made, what the tiles take of it.</param>
/// <param name="Helped">The work its toggles help: they are paid on it.</param>
/// <param name="Effectiveness">With the toggles that run.</param>
/// <param name="Tiles">Only where goods are made.</param>
public sealed record Turn(Seq<Worker> Workers, Seq<ToggleTurn> Toggles, Amount Work, Amount Helped, Sum<Share> Effectiveness, Amount Output, TilePlan? Tiles);

/// <summary>The week of one building, as it would be if it worked now.</summary>
public static class Turns
{
    /// <summary>Nobody is told that more tiles than this are missing.</summary>
    private const int MostTried = 64;

    /// <summary>What a building puts out this week, for whoever reckons with it before and after it has worked.</summary>
    /// <param name="hasWorked">In the week's own steps: what it did. Asked before the work of this week, it would tell of the last one.</param>
    public static Amount OutputOfThisWeek(this Reading reading, Key<BuildingKind> building, bool hasWorked) =>
        hasWorked ? reading.Output(building) : reading.TurnOf(building)?.Output ?? Amount.Zero;

    private static readonly Derived<(Key<BuildingKind> Building, int MoreTiles), Turn> Now = new("a building's week", (reading, asked) => WorkOut(reading, reading.Standing(asked.Building)!, asked.MoreTiles));

    /// <summary>With the goods that are there now: what other buildings make before it in the same week isn't there yet. Whoever wants that too asks the forecast.</summary>
    public static Turn? TurnOf(this Reading reading, Key<BuildingKind> building) => reading.Standing(building) is null ? null : reading.Get(Now, (building, 0));

    /// <summary>Tile by tile. Nothing, where no goods are made.</summary>
    public static TilePlan? PlanOf(this Reading reading, Key<BuildingKind> building) => reading.TurnOf(building)?.Tiles;

    /// <summary>What a tile gives in a week that is worked from its beginning to its end, as the building is now.</summary>
    public static Amount FullTile(this Reading reading, Recipe recipe) => PaceOf(reading, recipe.Building, reading.EffectivenessOf(recipe.Building).Total).Makes(recipe, Share.All);

    /// <summary>With its reasons, and the toggles that could run now. A building that doesn't stand has none.</summary>
    public static Sum<Share> EffectivenessOf(this Reading reading, Key<BuildingKind> building) => reading.TurnOf(building)?.Effectiveness ?? new(Share.None, []);

    /// <summary>How good a building where nobody works is, beside what it should be when the world is of this level.</summary>
    public static Share AgainstExpected(this Reading reading, Key<BuildingKind> building, int level)
    {
        return (Unrounded.Of(reading.EffectivenessOf(building).Total) / reading.ExpectedEffectiveness(level)).ToShare();
    }

    /// <summary>Of a building where nobody works, when the world is of this level.</summary>
    public static Share ExpectedEffectiveness(this Reading reading, int level) => reading.The<WorkNumbers>().Expected is var expected ? expected[Math.Clamp(level, 1, expected.Count) - 1] : default;

    /// <summary>What it would be for so much work, whoever does it.</summary>
    internal static Sum<Share> EffectivenessFor(this Reading reading, Key<BuildingKind> building, Amount work) => With(reading, building, TogglesOn(reading, building, work, new(reading)));

    /// <summary>How many more tiles would take work that is wasted now. What more of the same tiles couldn't use either counts for nothing.</summary>
    public static int MissingTiles(this Reading reading, Key<BuildingKind> building)
    {
        if (reading.PlanOf(building) is not { } plan || plan.Wasted <= Amount.Zero) return 0;
        // One that stops early takes less than a week's work, so it can be more tiles than weeks of work: as long as the last one tried still makes something, more are tried.
        int more = 1;
        while (Amount.Of(more) < plan.Wasted) more++;
        for (; ; more *= 2)
        {
            int used = reading.Get(Now, (building, more)).Tiles!.Tiles.Where(tile => tile.Makes > Amount.Zero).Select(tile => tile.Number + 1).LastOrDefault() - plan.Tiles.Count;
            if (used < more || more > MostTried) return Math.Max(0, used);
        }
    }

    /// <summary>
    /// What it would put out if nobody were away, for buildings that make no goods. A toggle counts that ran this week, or that found nobody to
    /// help and would have run.
    /// </summary>
    public static Amount OutputAtHome(this Reading reading, Key<BuildingKind> building)
    {
        if (reading.Standing(building) is null) return Amount.Zero;
        Amount work = Effort.Together(reading.WorkersAtHome(building));
        Seq<ToggleTurn> ran = reading.LastWork(building)?.Toggles ?? [];
        IEnumerable<ToggleTurn> toggles = TogglesOn(reading, building, work, new(reading)).Select(toggle => ran.FirstOrDefault(one => one.Toggle == toggle.Toggle) ?? toggle);
        return Effort.Together(work, With(reading, building, toggles).Total, reading.OutputTimes(building));
    }

    internal static void Add(Registry to) => to.Condition<EffectivenessAtLeast>((reading, asked, _) => reading.Buildings()
        .Where(building => (asked.Building is null || building.Kind == asked.Building) && (asked.Group is null || reading.Def(building.Kind).Group == asked.Group))
        .Any(building => reading.EffectivenessOf(building.Kind).Total >= asked.Least));

    private static Turn WorkOut(Reading reading, Building building, int moreTiles)
    {
        Key<BuildingKind> kind = building.Kind;
        Seq<Worker> workers = reading.WorkersIn(kind);
        Shelf shelf = new(reading);
        if (!reading.Def(kind).HasTiles)
        {
            Amount staff = Effort.Together(workers);
            Seq<ToggleTurn> toggles = TogglesOn(reading, kind, staff, shelf);
            return Turned(toggles, With(reading, kind, toggles), WorksAlone(reading, kind, workers) ? reading.The<WorkNumbers>().Least : staff, staff, null);
        }
        // What its toggles are paid on is what the tiles take without them.
        Amount taken = reading.UpgradesOf(kind).Any(upgrade => upgrade.Toggle is not null) ? Tiled(reading.WithoutToggles(kind).Total, new(reading)).Taken : Amount.Zero;
        Seq<ToggleTurn> running = TogglesOn(reading, kind, taken, shelf);
        Sum<Share> effectiveness = With(reading, kind, running);
        TilePlan plan = Tiled(effectiveness.Total, shelf);
        return Turned(running, effectiveness, plan.Taken, taken > Amount.Zero ? taken : plan.Taken, plan);

        TilePlan Tiled(Share effective, Shelf goods)
        {
            return new TilePlanner(reading, building, reading.PaintingWith(kind, moreTiles), workers, PaceOf(reading, kind, effective), goods).Plan(reading.Tiles(kind) + moreTiles);
        }

        Turn Turned(Seq<ToggleTurn> toggles, Sum<Share> effective, Amount work, Amount helped, TilePlan? tiles) =>
            new(workers, toggles, work, helped, effective, Effort.Together(work, effective.Total, reading.OutputTimes(kind)), tiles);
    }

    private static Pace PaceOf(Reading reading, Key<BuildingKind> building, Share effectiveness) => new(effectiveness, reading.Raise(WorkModule.GoodsMade, building, Share.All).Total, reading.OutputTimes(building));

    /// <summary>Where nobody has a job, the building does by itself what one beginner would.</summary>
    private static bool WorksAlone(Reading reading, Key<BuildingKind> building, Seq<Worker> workers) => workers.Count == 0 && !reading.Def(building).Jobs.Any(job => job.IsWork);

    /// <summary>One after the other, each takes all it needs or doesn't run. Where there is no work to help, none takes anything.</summary>
    private static Seq<ToggleTurn> TogglesOn(Reading reading, Key<BuildingKind> building, Amount work, Shelf shelf)
    {
        if (work <= Amount.Zero) return [];
        List<ToggleTurn> turns = [];
        foreach (Upgrade upgrade in reading.RunningToggles(building))
        {
            if (reading.Def(upgrade.Kind) is not { Group: UpgradeGroup.WorkToggle, Good: { } good }) continue;
            ToggleStep step = reading.The<WorkNumbers>().Toggles.Single(one => one.Step == upgrade.Toggle!.Step);
            Amount takes = Takes(reading, work, good, step);
            bool runs = shelf[good] >= takes;
            if (runs) shelf[good] -= takes;
            turns.Add(new(upgrade.Kind, good, takes, step.Gives, runs));
        }
        return turns.ToSeq();
    }

    private static Amount Takes(Reading reading, Amount work, Key<Good> good, ToggleStep step) => new(Rounding.Divide((Int128)work.Hundredths * step.Takes.Parts, reading.Def(good).Worth.Parts));

    /// <summary>What a toggle of a building that stands would take in a week like this one, at each of its steps, bought or not.</summary>
    public static Seq<(ToggleStep Step, Amount Takes)> StepsOf(this Reading reading, UpgradeKind toggle) => toggle is not { Group: UpgradeGroup.WorkToggle, Good: { } good } || reading.TurnOf(toggle.Building) is not { } turn ? []
        : reading.The<WorkNumbers>().Toggles.Where(step => step.Step >= toggle.Tier).Select(step => (step, Takes(reading, turn.Helped, good, step))).ToSeq();

    private static Sum<Share> With(Reading reading, Key<BuildingKind> building, IEnumerable<ToggleTurn> toggles)
    {
        Sum<Share> without = reading.WithoutToggles(building);
        Bonus[] running = [.. toggles.Where(toggle => toggle.Runs).Select(toggle => new Bonus(Line.Of("work/toggle", ("toggle", reading.UpgradeName(toggle.Toggle))), new InBuilding(building)) { Share = toggle.Gives })];
        return new(running.Aggregate(without.Total, (sum, bonus) => sum + bonus.Share), [.. without.Why, .. running]);
    }
}
