using Misfits.Core;

namespace Misfits.Factions;

/// <summary>What we have been through with each faction.</summary>
public static class Bonds
{
    public static Bond BondWith(this Reading reading, Key<Faction> faction) => reading.Row(FactionState.Bonds.Table, faction) ?? Bond.New;

    public static bool HasBlueprint(this Reading reading, Key<Faction> faction, Teaches what) => reading.BondWith(faction).Blueprints.ContainsKey(what);

    internal static void SetBond(this Change change, Key<Faction> faction, Func<Bond, Bond> otherwise)
    {
        Bond was = change.Now.BondWith(faction), now = otherwise(was);
        if (now != was) change.Put(FactionState.Bonds, faction, now);
    }

    /// <summary>
    /// Once everything has moved: the highest step so far, whether they still ask anything of us, and whether we owe them. A step that was
    /// lost and won back is no news, but that they give us work again is.
    /// </summary>
    internal static void LookAtThem(Change change)
    {
        if (!change.Now.FactionsAreOpen()) return;
        foreach (Key<Faction> faction in change.Now.Defs<Faction>().Select(faction => faction.Key))
        {
            Bond was = change.Now.BondWith(faction);
            FavourStep step = change.Now.StepOf(faction);
            bool bringsWork = step.Shares > 0, isInDebt = change.Now.IsInDebtTo(faction);
            change.SetBond(faction, bond => bond with { BringsWork = bringsWork, IsInDebt = isInDebt, Highest = step.From is { } from && from > bond.Highest ? from : bond.Highest });
            if (step.From > was.Highest) change.Tell(new StepReached(faction, step.Key));
            if (bringsWork && !was.BringsWork && !change.TellFirst(faction, new(FirstKind.Quest))) change.Tell(new WorkAgain(faction));
            if (was.BringsWork && !bringsWork) change.Tell(new WorkStopped(faction));
            if (isInDebt && !was.IsInDebt && !change.TellFirst(faction, new(FirstKind.MayRaid))) change.Tell(new InDebtAgain(faction));
            if (was.IsInDebt && !isInDebt) change.Tell(new DebtSettled(faction));
        }
    }
}
