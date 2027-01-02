using Misfits.Core;
using Misfits.Finds;
using Misfits.Units;

namespace Misfits.Factions;

/// <summary>What a faction does for the first time waits until an event tells of it, and then comes with it.</summary>
public static class Firsts
{
    /// <summary>All that waits, the longest first.</summary>
    public static Seq<(Key<Faction> Faction, FirstTime What)> FirstsWaiting(this Reading reading) =>
        (from bond in reading.Of(FactionState.Bonds.Table) from first in bond.Value.Firsts where !first.IsTold select (bond.Key, first.What)).ToSeq();

    /// <summary>Its event has come, and this comes with it.</summary>
    /// <param name="gender">The event tells of a man or a woman.</param>
    /// <returns>What came to the fort with it.</returns>
    public static Seq<Loot> GiveFirst(this Change change, Key<Faction> faction, FirstTime what, Gender? gender = null)
    {
        First? waits = change.Now.BondWith(faction).Firsts.FirstOrDefault(first => first.What == what);
        change.SetBond(faction, bond => bond with { Firsts = [.. bond.Firsts.Where(first => first.What != what), new(what, null, IsTold: true)], MayRaid = bond.MayRaid || what.Kind == FirstKind.MayRaid });
        switch (what.Kind)
        {
            case FirstKind.MayRaid: break;
            case FirstKind.Quest: change.SureQuestFrom(faction); break;
            case FirstKind.PeopleBlueprint: change.GiveBlueprint(faction, Teaches.People, withEvent: true); break;
            case FirstKind.BuildingBlueprint: change.GiveBlueprint(faction, Teaches.Building, withEvent: true); break;
            default:
                Reward held = waits?.Held ?? throw new InvalidOperationException($"No {what.Kind} of {faction} waits for its event.");
                if (what.Kind == FirstKind.Gift) return change.GiveGift(faction, held, change.Dice($"first gift of {faction}", held.Needs.Hundredths), withEvent: true);
                change.GiveSomebody(faction, held, isCaptive: false, gender, withEvent: true);
                return [new CoveredLoot(new(FindKind.Recruit, held.Star!.Value), change.Now.RarityOf(FindKind.Recruit, held.Star.Value))];
        }
        return [];
    }

    /// <summary>Whether it is the first time. Then its event will tell of it.</summary>
    internal static bool TellFirst(this Change change, Key<Faction> faction, FirstTime what, Reward? held = null)
    {
        if (change.Now.BondWith(faction).Firsts.Any(first => first.What == what)) return false;
        change.SetBond(faction, bond => bond with { Firsts = [.. bond.Firsts, new(what, held, IsTold: false)] });
        change.Tell(new FirstReady(faction, what));
        return true;
    }

    /// <summary>It is there or on its way, and be it that it was begun for more favour than there is now.</summary>
    internal static bool IsSent(this Bond bond, Teaches what)
    {
        (FirstKind first, RewardKind reward) = what == Teaches.People ? (FirstKind.PeopleBlueprint, RewardKind.PeopleBlueprint) : (FirstKind.BuildingBlueprint, RewardKind.BuildingBlueprint);
        return bond.Blueprints.ContainsKey(what) || bond.Firsts.Any(one => one.What.Kind == first) || bond.People.Saved.Any(one => one.Kind == reward);
    }
}
