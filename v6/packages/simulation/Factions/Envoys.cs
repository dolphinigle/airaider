using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Factions;

/// <summary>Another envoy of this faction comes in the place of the one we have. They bring nothing else: whoever it is, the faction is the same.</summary>
public sealed record DismissEnvoy(Key<Faction> Faction) : Command;

/// <summary>Who speaks for a faction: one and the same person all game long, in the Embassy and at its quests (D-1103 point 4492).</summary>
public static class Envoys
{
    private static readonly Derived<Key<Faction>, Seq<Envoy>> OfFaction = new("envoys of a faction", (reading, faction) => reading.Defs<Envoy>().Where(envoy => envoy.Faction == faction).ToSeq());

    /// <summary>Whom they sent at first was settled with the game; only who came after that is written down.</summary>
    public static Envoy EnvoyOf(this Reading reading, Key<Faction> faction) => reading.Row(FactionState.Envoys.Table, faction) is { } sent
        ? reading.Def(sent.Who)
        : reading.Settled("the first envoy of " + faction.Name).Pick(reading.Get(OfFaction, faction));

    internal static void Add(Registry to) => to.Sells<DismissEnvoy>(
        (reading, _) => reading.FactionsAreOpen() ? null : Refusal.Because("factions/nobody-comes"),
        (reading, dismiss) => new() { Pays = [new(Favour.HoldingOf(dismiss.Faction), reading.The<FactionNumbers>().OtherEnvoy)] },
        (_, _) => Line.Of("factions/other-envoy"),
        (change, dismiss, _) =>
        {
            (Key<Faction> faction, Envoy before) = (dismiss.Faction, change.Now.EnvoyOf(dismiss.Faction));
            int sent = (change.Now.Row(FactionState.Envoys.Table, faction)?.Times ?? 0) + 1;
            Seq<Envoy> others = change.Now.Get(OfFaction, faction).Where(envoy => envoy != before).ToSeq();
            change.Put(FactionState.Envoys, faction, new(change.Dice("another envoy of " + faction.Name, sent).Pick(others).Key, sent));
        },
        throwsDice: true);
}
