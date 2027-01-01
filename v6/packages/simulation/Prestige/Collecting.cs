using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Prestige;

/// <summary>What the company met, made or won for the first time. The buildings count it, and it stays when the thing itself is gone.</summary>
public static class Collecting
{
    public static int HowManyOf(this Reading reading, Measure collection) => reading.Row(PrestigeState.Collections.Table, collection)?.Things.Count ?? 0;

    /// <summary>In which week. None: not yet.</summary>
    public static int? MetIn(this Reading reading, Measure collection, string what) =>
        reading.Row(PrestigeState.Collections.Table, collection) is { } all && all.Things.TryGetValue(what, out int week) ? week : null;

    internal static void Add(Registry to)
    {
        to.Hear<FightEnded>((change, ended) =>
        {
            if (!ended.Record.IsWon) return;
            foreach (Foe foe in ended.Bout.Foes) change.Collect(Measure.EnemiesBeaten, $"{ended.Bout.Kind}/{foe.Class}");
        });
        to.Hear<QuestWon>((change, won) =>
        {
            // Whoever comes to the fort is beaten there.
            if (won.Quest.Origin != Origin.AtHome) change.Collect(Measure.PlacesWon, won.Quest.Place.Name);
        });
        // With somebody of the other sex it is still the same one.
        to.Hear<CurioMet>((change, met) => change.Collect(Measure.CuriosMet, $"{met.Place}/{change.Now.Def(met.Place).Curios.FirstOrDefault(curio => curio.Other == met.Curio)?.Key ?? met.Curio}"));
        to.Hear<GoodFirstMade>((change, made) => change.Collect(Measure.GoodsMade, made.Good.Name));
        to.Hear<BlueprintCame>((change, came) => change.Collect(Measure.Blueprints, $"{came.Faction}/{came.What}"));
        to.Hear<ItemGained>((change, gained) => change.Collect(Measure.ItemsGained, $"{gained.Item.Kind}/{gained.Item.Star}"));
        to.Hear<EpithetEarned>((change, earned) => change.Collect(Measure.Epithets, earned.Epithet.Name));
        to.Hear<UnitJoined>((change, joined) => change.CollectTraitsOf(joined.Unit));
        to.Hear<StandingChanged>((change, changed) => change.CollectTraitsOf(changed.Unit));
        to.Hear<TraitChanged>((change, changed) => change.CollectTraitsOf(changed.Unit));
    }

    /// <summary>A captive's aren't ours yet.</summary>
    private static void CollectTraitsOf(this Change change, Id<Unit> unit)
    {
        if (!change.Now.IsOfTheCompany(unit)) return;
        foreach (Key<Trait> trait in change.Now.Unit(unit).Traits) change.Collect(Measure.TraitsMet, trait.Name);
    }

    private static void Collect(this Change change, Measure collection, string what)
    {
        if (change.Now.MetIn(collection, what) is not null) return;
        Collection all = change.Now.Row(PrestigeState.Collections.Table, collection) ?? Collection.Empty;
        change.Put(PrestigeState.Collections, collection, new(all.Things.Add(what, change.Now.Week())));
        change.Tell(new CollectionGrew(collection, what));
    }
}
