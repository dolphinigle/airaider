using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>Whoever goes short of food or drink for too long leaves. Thralls can't, and the player's own person never does.</summary>
public static class GoingHungry
{
    /// <summary>In a row, for each need of which they went short last week.</summary>
    public static ImmutableSortedDictionary<Key<Need>, int> HungryWeeks(this Reading reading, Id<Unit> unit) => reading.Row(NeedState.Hunger.Table, unit)?.Weeks ?? ImmutableSortedDictionary<Key<Need>, int>.Empty;

    internal static void Count(Change change)
    {
        foreach (Id<Unit> unit in change.Now.Mercs())
        {
            ImmutableSortedDictionary<Key<Need>, int> before = change.Now.HungryWeeks(unit);
            ImmutableSortedDictionary<Key<Need>, int> weeks = change.Now.NeedsMet(unit).Where(need => need.IsShort).ToImmutableSortedDictionary(need => need.Need, need => before.GetValueOrDefault(need.Need) + 1);
            if (weeks.Count > 0) change.Put(NeedState.Hunger, unit, new(weeks));
            else change.Drop(NeedState.Hunger, unit);
            foreach ((Key<Need> need, int howLong) in weeks) change.Tell(new WentHungry(unit, need, howLong));
        }
        LeaveOrWarn(change);
    }

    private static void LeaveOrWarn(Change change)
    {
        NeedNumbers numbers = change.Now.The<NeedNumbers>();
        var hungriest = change.Now.Of(NeedState.Hunger.Table)
            .Where(row => !change.Now.Unit(row.Key).IsAvatar)
            .Select(row => (Unit: row.Key, Worst: row.Value.Weeks.MaxBy(need => need.Value)))
            .Where(one => one.Worst.Value >= numbers.LeaveAfter - 1)
            .OrderByDescending(one => one.Worst.Value).ThenBy(one => change.Now.LevelOf(one.Unit)).ThenBy(one => one.Unit).ToSeq();
        int left = 0;
        foreach (var one in hungriest)
        {
            if (one.Worst.Value < numbers.LeaveAfter || left == numbers.LeaveEachWeek)
            {
                change.Tell(new WarnedOfLeaving(one.Unit, one.Worst.Key));
                continue;
            }
            left++;
            change.Tell(new LeftHungry(one.Unit, one.Worst.Key));
            change.Leave(one.Unit, change.Now.Def(one.Worst.Key).LeavesAs!.Value);
        }
    }
}
