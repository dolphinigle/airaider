using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>The few things that are somebody's very own: one good of each tier, dealt once and kept for life.</summary>
public static class Comforts
{
    // Beside what somebody wishes for: that hangs on whether they have them, and not on every week that turns.
    private static readonly Derived<Id<Unit>, bool> AreTheirs = new("whether somebody has their own comforts yet", (reading, unit) => reading.Row(NeedState.OwnThings.Table, unit)?.From <= reading.Week());

    private static readonly Derived<Key<Need>, Seq<int>> TiersGiven = new("tiers of own comforts a need gives", (reading, need) =>
        reading.Able<OwnComforts>().Where(able => able.Building.Kind == reading.BuildingFor(need)).Select(able => able.Ability.Tier).ToSeq());

    public static Seq<Comfort> ComfortsOf(this Reading reading, Id<Unit> unit) => (reading.Row(NeedState.OwnThings.Table, unit)?.Comforts ?? []).Select(reading.Def).ToSeq();

    /// <summary>What they wish for, as soon as they have been here for a week.</summary>
    public static Seq<Comfort> WishesOf(this Reading reading, Id<Unit> unit) => reading.Get(AreTheirs, unit) ? reading.ComfortsOf(unit) : [];

    /// <summary>Those they are given now: once the fort provides for that tier.</summary>
    internal static IEnumerable<Comfort> ComfortsGiven(this Reading reading, Id<Unit> unit, Key<Need> need) =>
        reading.WishesOf(unit).Where(comfort => reading.Get(TiersGiven, need).Contains(comfort.Tier));

    /// <summary>Nobody sees beforehand what it will be, so nothing they show may hang on it: that is why whoever comes at the end of a week has them from the next one on.</summary>
    internal static void Deal(Change change, Id<Unit> unit, int from)
    {
        if (change.Now.Row(NeedState.OwnThings.Table, unit) is not null) return;
        change.Unseen(unseen =>
        {
            Dice dice = unseen.Dice("own comforts", unit.Number);
            unseen.Put(NeedState.OwnThings, unit, new(unseen.Now.Defs<Comfort>().GroupBy(comfort => comfort.Tier).OrderBy(tier => tier.Key).Select(tier => dice.Pick([.. tier]).Key).ToSeq(), from));
        });
    }
}
