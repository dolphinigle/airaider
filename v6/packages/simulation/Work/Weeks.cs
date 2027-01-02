using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Work;

/// <summary>The fort has once made a good of this tier, or of a higher one.</summary>
public sealed record MadeGoodOfTier(int Tier) : Condition;

/// <summary>The fort has once made this good, or so much of it in all its weeks.</summary>
public sealed record MadeGood(Key<Good> Good) : Condition
{
    public Amount? AtLeast { get; init; }
}

/// <summary>And one that other goods go into.</summary>
public sealed record MadeGoodOutOfAnother : Condition;

/// <summary>The fort's week of work, and what is known of it afterwards.</summary>
public static class Weeks
{
    private static readonly Index<Id<Unit>, WorkerPart> ByUnit = new("parts of the output by unit", reading => reading.Of(WorkState.Done.Table).Values.SelectMany(done => done.Parts), part => part.Unit);

    /// <summary>Each building's work is a step of its own, in the order in which they work. So one finds what those before it made.</summary>
    public static Seq<Step> Run(this Reading reading) => reading.Buildings().Select(building => new Step($"{building.Kind} works", change => WorkIn(change, building.Kind))).ToSeq();

    /// <summary>What came of its last week. Nothing, when it hasn't worked yet.</summary>
    public static Done? LastWork(this Reading reading, Key<BuildingKind> building) => reading.Row(WorkState.Done.Table, building);

    /// <summary>What it put out in its last week of work.</summary>
    public static Amount Output(this Reading reading, Key<BuildingKind> building) => reading.LastWork(building)?.Output ?? Amount.Zero;

    /// <summary>What somebody had in it, wherever they worked. Nothing, when they didn't.</summary>
    public static WorkerPart? PartOf(this Reading reading, Id<Unit> unit) => reading.At(ByUnit, unit) is [var part, ..] ? part : null;

    public static bool EverMade(this Reading reading, Key<Good> good) => reading.FirstMadeIn(good) is not null;

    public static int? FirstMadeIn(this Reading reading, Key<Good> good) => reading.Row(WorkState.MadeSoFar.Table, good)?.FirstWeek;

    /// <summary>In all the weeks since the fort stands, used up or not.</summary>
    public static Amount MadeInAll(this Reading reading, Key<Good> good) => reading.Row(WorkState.MadeSoFar.Table, good)?.HowMuch ?? Amount.Zero;

    /// <summary>What work and needs asked for in the last week.</summary>
    internal static Amount UsedInAWeek(this Reading reading, Holding what) => reading.LastWeek(what).Wanted;

    /// <summary>The fort made it once, or it went through its stock of late.</summary>
    internal static bool HasHad(this Reading reading, Key<Good> good) =>
        reading.EverMade(good) || reading.ThisWeek(Holdings.Of(good)).Entries.Count > 0 || reading.LastWeek(Holdings.Of(good)).Entries.Count > 0;

    /// <summary>A week in a job teaches a week of its skill, however much came of it; whoever teaches learns what they teach.</summary>
    internal static void LearnAll(Change change)
    {
        foreach (Building building in change.Now.Buildings())
            foreach (WorkerPart part in change.Now.LastWork(building.Kind)?.Parts ?? [])
                if (change.Now.IsHere(part.Unit) && change.Now.SkillsOf(part.Unit).GetValueOrDefault(part.Skill) is { } own) change.GiveXp(part.Unit, part.Skill, change.Now.XpOfAWeek(own.Level), Teacher.Work);
    }

    private static void WorkIn(Change change, Key<BuildingKind> building)
    {
        Turn turn = change.Now.TurnOf(building)!;
        foreach (ToggleTurn toggle in turn.Toggles)
        {
            change.Use(toggle.Good, toggle.Runs ? toggle.Takes : Amount.Zero, toggle.Takes, Line.Of("work/toggle-in", ("toggle", change.Now.UpgradeName(toggle.Toggle)), ("building", change.Now.BuildingName(building))));
            if (!toggle.Runs) change.Tell(new ToggleStarved(building, toggle.Toggle, toggle.Good));
        }
        Seq<Made> made = turn.Tiles is { } tiles ? MakeAll(change, building, tiles) : [];
        if (change.Now.Able<Heals>().Any(healing => healing.Building.Kind == building)) TreatAll(change, building, turn.Workers);
        Amount staff = Effort.Together(turn.Workers);
        Seq<WorkerPart> parts = turn.Workers.Select(worker => new WorkerPart(worker.Unit, worker.Skill, new(Rounding.Divide((Int128)turn.Output.Hundredths * worker.Work.Hundredths, Math.Max(1, staff.Hundredths))))).ToSeq();
        change.Put(WorkState.Done, building, new(turn.Work, turn.Effectiveness.Total, turn.Output, parts, made, turn.Toggles));
        foreach (WorkerPart part in parts) change.Tell(new Worked(part.Unit, building, part.Output));
    }

    private static Seq<Made> MakeAll(Change change, Key<BuildingKind> building, TilePlan plan)
    {
        if (change.Now.PaintingOf(building).IsAuto) change.PutPaint(building, plan);
        Line madeHere = Line.Of("work/made-in", ("building", change.Now.BuildingName(building)));
        foreach (TileWeek tile in plan.Tiles.Where(tile => tile.Makes > Amount.Zero || tile.Wants.Count > 0))
        {
            Recipe recipe = change.Now.Def(tile.Recipe!.Value);
            Line usedFor = Line.Of("work/used-for", ("good", change.Now.NameOf(recipe.Makes)));
            for (int one = 0; one < recipe.From.Count; one++)
            {
                Amount uses = tile.Uses.Count > 0 ? tile.Uses[one] : Amount.Zero;
                change.Use(recipe.From[one], uses, tile.Wants[one] > uses ? tile.Wants[one] : uses, usedFor);
            }
            if (tile.Makes > Amount.Zero) change.Make(recipe.Makes, tile.Makes, madeHere);
        }
        Seq<Made> made = plan.Tiles.Where(tile => tile.Makes > Amount.Zero).GroupBy(tile => change.Now.Def(tile.Recipe!.Value).Makes, tile => tile.Makes)
            .Select(ofOne => new Made(building, ofOne.Key, ofOne.Aggregate(Amount.Zero, (sum, amount) => sum + amount))).ToSeq();
        foreach (Made one in made)
        {
            change.Tell(one);
            if (change.Now.GoodOf(one.What) is not { Key: var good }) continue;
            int? firstWeek = change.Now.FirstMadeIn(good);
            change.Put(WorkState.MadeSoFar, good, new(firstWeek ?? change.Now.Week(), change.Now.MadeInAll(good) + one.Amount));
            if (firstWeek is null) change.Tell(new GoodFirstMade(good, change.Now.Week()));
        }
        IEnumerable<PassedOver> starved = plan.PassedOver.Concat(plan.Tiles.Where(tile => tile is { Stop: TileStop.GoodsShort, Makes.Hundredths: 0 }).Select(tile => new PassedOver(change.Now.Def(tile.Recipe!.Value).Makes, tile.Missing)));
        foreach (PassedOver passed in starved.DistinctBy(one => one.What)) change.Tell(new TileStarved(building, passed.What, passed.Missing));
        return made;
    }

    /// <summary>In each bed the worst wound goes, whole, if its fee is there. Nobody needs to work here for that; whoever does is said to have done it.</summary>
    private static void TreatAll(Change change, Key<BuildingKind> building, Seq<Worker> workers)
    {
        IEnumerable<Id<Unit>> lying = change.Now.Def(building).Jobs.Where(job => !job.IsWork).SelectMany(job => change.Now.Sitting(new(building, job.Name))).Where(unit => !change.Now.IsAway(unit));
        foreach (Id<Unit> unit in lying.ToSeq())
        {
            if (change.Now.WorstWoundOf(unit) is not { } wound) continue;
            Amount fee = change.Now.FeeOf(wound.Star), gold = change.Now.Free(Holdings.Gold);
            if (gold < fee)
            {
                change.Tell(new TreatmentUnpaid(unit, fee - (gold > Amount.Zero ? gold : Amount.Zero)));
                continue;
            }
            change.Take(Holdings.Gold, fee, Line.Of("work/treated", ("who", new Somebody(unit))));
            change.Heal(wound.Id, workers.Count > 0 ? workers[0].Unit : null);
            change.Tell(new Treated(unit, wound, fee));
        }
    }
}
