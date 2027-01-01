using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Factions;

public enum Tie { None, Own, AtOdds }

/// <summary>How the factions stand to each other. A war or a pact begins and ends with its event, never before.</summary>
public static class Between
{
    /// <summary>All that brews, runs, or waits for its event; the oldest first.</summary>
    public static Seq<Relation> Relations(this Reading reading) => reading.Of(FactionState.Relations.Table).Values.ToSeq();

    public static Relation? Relation(this Reading reading, Id<Relation> id) => reading.Row(FactionState.Relations.Table, id);

    /// <summary>The one it is in. A faction is in one at most.</summary>
    public static Relation? RunningOf(this Reading reading, Key<Faction> faction) => reading.Relations().FirstOrDefault(relation => relation.IsRunning && relation.Has(faction));

    /// <summary>From this week on.</summary>
    public static void BeginRelation(this Change change, Id<Relation> id)
    {
        change.Put(FactionState.Relations, id, change.Now.Relation(id)! with { Stage = RelationStage.Running, FirstWeek = change.Now.Week() });
        change.Tell(new RelationBegan(id));
    }

    public static void EndRelation(this Change change, Id<Relation> id) => change.Drop(FactionState.Relations, id);

    /// <summary>The faction somebody comes from. Some come from none.</summary>
    public static Key<Faction>? OriginOf(this Reading reading, Id<Unit> unit) => reading.Settled("comes from a faction", unit.Number).Chance(reading.The<FactionNumbers>().FromNowhere)
        ? null : reading.Defs<Faction>().Single(faction => faction.People == reading.Unit(unit).People).Key;

    /// <summary>Whether they are somebody's own people, or in a conflict with them this week.</summary>
    public static Tie TieTo(this Reading reading, Id<Unit> unit, Key<Faction> faction) => reading.OriginOf(unit) is not { } own ? Tie.None
        : own == faction ? Tie.Own
        : reading.RunningOf(faction) is { } relation && relation.Has(own) && reading.Def(relation.Kind).IsConflict ? Tie.AtOdds : Tie.None;

    /// <summary>At the end of a week, for the one that comes.</summary>
    internal static void Move(Change change)
    {
        if (!change.Now.FactionsAreOpen()) return;
        int next = change.Now.Week() + 1;
        foreach (Relation relation in change.Now.Relations())
        {
            if (relation.Stage == RelationStage.Brewing && relation.BeginsFrom <= next) Goes(relation with { Stage = RelationStage.Due }, new RelationDue(relation.Id));
            // Who wins changes nothing.
            if (relation.Stage == RelationStage.Running && relation.LastWeek < next)
                Goes(relation with { Stage = RelationStage.Ending, Winner = change.Now.Def(relation.Kind).IsConflict ? change.Dice("who wins", relation.Id.Number).Pick([relation.A, relation.B]) : null }, new RelationOver(relation.Id));
        }
        MayBrew(change, next);

        void Goes(Relation relation, Fact told)
        {
            change.Put(FactionState.Relations, relation.Id, relation);
            change.Tell(told);
        }
    }

    private static void MayBrew(Change change, int next)
    {
        BetweenNumbers numbers = change.Now.The<FactionNumbers>().Between;
        Dice dice = change.Dice("between factions", next);
        Seq<Relation> all = change.Now.Relations();
        if (all.Count >= numbers.Most || !dice.Chance(numbers.Brews)) return;
        Seq<Key<Faction>> two = dice.Shuffle(change.Now.Defs<Faction>().Select(faction => faction.Key).Where(faction => !all.Any(relation => relation.Has(faction))));
        Id<Relation> id = change.NewId<Relation>();
        change.Put(FactionState.Relations, id, new(id, dice.Pick(change.Now.Defs<RelationKind>()).Key, two[0], two[1], next + numbers.Ahead, numbers.Shortest + dice.Below(numbers.Longest - numbers.Shortest + 1)));
        change.Tell(new RelationBrews(id));
    }
}
