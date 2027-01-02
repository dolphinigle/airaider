using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>What comes with news because of what it tells of: the gift with the envoy, the child with its birth. The system that held it back gives it.</summary>
internal static class Brought
{
    public static bool IsEmbassy(Reading reading, Key<BuildingKind> building) => reading.Able<MeetsFactions>().Any(one => one.Building.Kind == building);

    /// <summary>The first envoys bring goodwill from the people most of ours are of.</summary>
    public static IEnumerable<Deed> ByOpening(Change change, BuildingBuilt built)
    {
        if (!IsEmbassy(change.Now, built.Building) || change.Now.FirstEnvoyFrom() is not { } faction) return [];
        Amount favour = change.Now.The<EventNumbers>().ForEmbassy;
        change.AddFavour(faction, favour, Doing.Why(change.Now));
        return [new(null, Line.Of("events/favour-more", ("faction", change.Now.NameOf(faction)), ("amount", favour)))];
    }

    public static IEnumerable<Deed> ByTier(Change change, TierReached reached)
    {
        Rung begins = change.Now.Def(change.Now.Def(reached.Tier).From!.Value);
        Seq<Loot> gives = change.Now.GivesOf(begins);
        change.GiveTierReward(reached.Tier);
        return [new(null, Line.Of("events/tier-reached", ("tier", change.Now.NameOf(reached.Tier)))), .. Given.Of(change.Now, gives)];
    }

    public static IEnumerable<Deed> ByFaction(Change change, FirstReady ready, Telling? telling)
    {
        // Who is seen in the picture is who comes.
        Seq<Loot> came = change.GiveFirst(ready.Faction, ready.What, telling?.Story.Crowd switch { Crowd.Men => Gender.Man, Crowd.Women => Gender.Woman, _ => null });
        Line says = ready.What.Kind switch
        {
            FirstKind.Quest => Line.Of("events/first-quest", From()),
            FirstKind.PeopleBlueprint or FirstKind.BuildingBlueprint => Line.Of("events/first-blueprint", From()),
            FirstKind.Recruit => Line.Of("events/first-recruit", From()),
            FirstKind.Gift => Line.Of("events/first-gift", From()),
            _ => Line.Of("events/may-raid", From()),
        };
        return [new(null, says), .. Given.Of(change.Now, came)];

        (string, Said) From() => ("faction", change.Now.NameOf(ready.Faction));
    }

    /// <summary>What is at stake, should nobody beat them.</summary>
    public static IEnumerable<Deed> ByRaid(Change change, Id<Quest> card) =>
        [new(new MovesGold(Way.Down), Line.Of("events/would-take", ("amount", Raids.Takes(change.Now, change.Now.Quest(card)!))))];

    public static IEnumerable<Deed> ByBeginning(Change change, RelationDue due)
    {
        change.BeginRelation(due.Relation);
        return [new(null, Line.Of("events/relation-begins", Between(change.Now, due.Relation)))];
    }

    public static IEnumerable<Deed> ByEnding(Change change, RelationOver over)
    {
        Line says = Line.Of("events/relation-ends", Between(change.Now, over.Relation));
        change.EndRelation(over.Relation);
        return [new(null, says)];
    }

    public static IEnumerable<Deed> ByWedding(Change change, WeddingDue due)
    {
        change.Marry(due.A, due.B);
        return [new(null, Line.Of("events/married", ("a", new Somebody(due.A)), ("b", new Somebody(due.B))))];
    }

    /// <summary>A story of two of one sex never says who the child is, so a line under it does.</summary>
    public static IEnumerable<Deed> ByChild(Change change, Id<Child> id)
    {
        Child before = change.Now.Child(id);
        change.ChildGoesOn(id);
        if (before.Stage == ChildStage.Unannounced) return [new(null, Line.Of("events/expecting", ("a", new Somebody(before.Parents.First)), ("b", new Somebody(before.Parents.Second))))];
        Inborn born = before.Ticket!.Inborn;
        (string, Said)[] who = [("child", new OnTree(before.Person ?? change.Now.Child(id).Person!.Value)), ("people", change.Now.NameOf(born.People))];
        bool isSon = born.Gender == Gender.Man;
        return [new(null, before.Stage switch
        {
            ChildStage.Expected => isSon ? Line.Of("events/son-born", who) : Line.Of("events/daughter-born", who),
            ChildStage.Baby => isSon ? Line.Of("events/son-is-one", who) : Line.Of("events/daughter-is-one", who),
            _ => isSon ? Line.Of("events/son-is-home", who) : Line.Of("events/daughter-is-home", who),
        })];
    }

    private static (string, Said)[] Between(Reading reading, Id<Factions.Relation> id) => reading.Relation(id) is { } relation
        ? [("kind", reading.NameOf(relation.Kind)), ("a", reading.NameOf(relation.A)), ("b", reading.NameOf(relation.B))] : [];
}
