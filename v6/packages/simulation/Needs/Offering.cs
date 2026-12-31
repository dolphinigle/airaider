using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>What there is to be had for each need, whoever gets it.</summary>
public static class Offering
{
    private static readonly Derived<Key<Need>, Key<BuildingKind>> Building = new("where a need is met", (reading, need) => reading.Defs<BuildingKind>().Single(building => building.Can.Contains(new Serves(need))).Key);

    // The one that is there with the building comes first.
    private static readonly Derived<Key<Need>, Seq<NeedItem>> Items = new("what meets a need", (reading, need) => reading.Defs<NeedItem>().Where(item => item.Need == need)
        .OrderBy(item => item.Tier).ThenBy(item => item.Upgrade is not null).ToSeq());

    private static readonly Derived<Key<Need>, Seq<NeedItem>> OnPage = new("what is served for a need", (reading, need) => reading.IsServed(need)
        ? reading.Get(Items, need).Where(item => item.Upgrade is not { } by || reading.Upgrade(by) is { Toggle.Runs: true }).ToSeq()
        : reading.Def(need).HasRations ? reading.Rations(need) : []);

    /// <summary>Those of mercs, or of thralls, in the order in which they are shown.</summary>
    public static Seq<Need> NeedsOf(this Reading reading, Standing whose) => reading.Defs<Need>().Where(need => need.Whose == whose).OrderBy(need => need.Order).ToSeq();

    public static Key<BuildingKind> BuildingFor(this Reading reading, Key<Need> need) => reading.Get(Building, need);

    /// <summary>Its building stands. Nobody has to work there.</summary>
    public static bool IsServed(this Reading reading, Key<Need> need) => reading.Standing(reading.BuildingFor(need)) is not null;

    /// <summary>What everybody could have now: what is bought and switched on, or the rations before the building stands.</summary>
    public static Seq<NeedItem> ItemsFor(this Reading reading, Key<Need> need) => reading.Get(OnPage, need);

    /// <summary>What it is called: like the upgrade that brought it.</summary>
    public static Line NameOf(this Reading reading, NeedItem item) => item.Upgrade is { } upgrade ? reading.UpgradeName(upgrade) : reading.NameOf(item.Key);

    /// <summary>It is met for nothing this week, with everything the fort owns for it.</summary>
    public static bool IsFree(this Reading reading, Key<Need> need) => reading.Row(NeedState.Free.Table, need) is { } free && free.Until >= reading.Week() && reading.IsServed(need);

    /// <param name="weeks">With this one.</param>
    public static void MeetFree(this Change change, Key<Need> need, int weeks) => change.Put(NeedState.Free, need, new(change.Now.Week() + weeks - 1));

    /// <summary>What everybody gets before there is a building for it.</summary>
    internal static Seq<NeedItem> Rations(this Reading reading, Key<Need> need) => reading.Get(Items, need).Where(item => item.Upgrade is null).ToSeq();

    /// <summary>Also what is switched off.</summary>
    internal static Seq<NeedItem> Owned(this Reading reading, Key<Need> need) => reading.Get(Items, need).Where(item => item.Upgrade is not { } by || reading.HasUpgrade(by)).ToSeq();
}
