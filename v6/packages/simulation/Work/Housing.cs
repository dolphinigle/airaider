using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Work;

/// <summary>Who has a bed or a cell. Nobody is taken in without one, but a child of ours who comes home; they take the next that is free.</summary>
public static class Housing
{
    private static readonly Index<Standing, (Id<Unit> Unit, Standing For)> Taken = new("beds taken", reading => reading.Of(WorkState.Beds.Table).Select(row => (row.Key, row.Value.For)), row => row.For);

    /// <param name="whom">Merc or Thrall.</param>
    public static int FreeBeds(this Reading reading, Standing whom) => Math.Max(0, reading.Beds(whom) - reading.At(Taken, whom).Count);

    /// <summary>The longest here first.</summary>
    public static Seq<Id<Unit>> WithoutBed(this Reading reading, Standing whom) => (whom == Standing.Merc ? reading.Mercs() : reading.Thralls())
        .Where(unit => reading.Row(WorkState.Beds.Table, unit) is null)
        .OrderByDescending(reading.WeeksWithUs).ThenBy(unit => unit)
        .ToSeq();

    /// <summary>Keeps one for somebody who will be a merc or a thrall. It is theirs when they are.</summary>
    /// <param name="from">They give up theirs for it, and nobody who waits for one comes in between.</param>
    public static void HoldBed(this Change change, Id<Unit> unit, Standing whom, Id<Unit>? from = null)
    {
        if (from is { } giver) change.Drop(WorkState.Beds, giver);
        if (change.Now.FreeBeds(whom) == 0) throw new InvalidOperationException($"There is no bed free for {unit}.");
        if (change.Now.Row(WorkState.Beds.Table, unit) is not null) throw new InvalidOperationException($"{unit} has a bed.");
        change.Put(WorkState.Beds, unit, new(whom));
    }

    /// <summary>Whoever had none gets it.</summary>
    public static void GiveUpBed(this Change change, Id<Unit> unit)
    {
        change.Drop(WorkState.Beds, unit);
        change.GiveBeds();
    }

    internal static void Add(Registry to)
    {
        to.Forbid<Demolish>((reading, demolish) => reading.BuildingAt(demolish.Room) is { } building
            && reading.Able<Houses>().Any(house => house.Building.Kind == building && reading.FreeBeds(house.Ability.Whom) < house.Ability.Each) ? Refusal.Because("work/beds-in-use") : null);
        to.Hear<UnitJoined>((change, _) => change.GiveBeds());
        to.Hear<StandingChanged>((change, changed) =>
        {
            if (change.Now.Row(WorkState.Beds.Table, changed.Unit) is { } bed && bed.For != changed.To) change.Drop(WorkState.Beds, changed.Unit);
            change.GiveBeds();
        });
        to.Hear<UnitLeft>((change, left) => change.GiveUpBed(left.Unit));
        to.Hear<BuildingBuilt>((change, _) => change.GiveBeds());
        to.Hear<RoomAdded>((change, _) => change.GiveBeds());
    }

    private static void GiveBeds(this Change change)
    {
        foreach (Standing whom in new[] { Standing.Merc, Standing.Thrall })
            foreach (Id<Unit> unit in change.Now.WithoutBed(whom).Take(change.Now.FreeBeds(whom))) change.Put(WorkState.Beds, unit, new(whom));
    }
}
