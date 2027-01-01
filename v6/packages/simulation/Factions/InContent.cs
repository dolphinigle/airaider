using Misfits.Core;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Factions;

/// <summary>The fort stands in such a land.</summary>
public sealed record LandIs(Key<LandKind> Kind) : Condition;

/// <summary>The fort stands in this country.</summary>
public sealed record CountryIs(Key<Country> Country) : Condition;

/// <summary>How a faction feels about us. A step of less than nothing means just that one, any other that one and all above.</summary>
public sealed record LikesUs(Key<Faction> Faction, Key<FavourStep> Step) : Condition;

/// <summary>Any of them does, so much or more.</summary>
public sealed record SomebodyLikesUs(Key<FavourStep> Step) : Condition;

/// <summary>Two of them are at odds.</summary>
public sealed record FactionsAreAtOdds : Condition;

/// <summary>We are in its debt, and it has said what comes of that.</summary>
public sealed record MayCollect(Key<Faction> Faction) : Condition;

/// <summary>It has such a war or pact with somebody.</summary>
public sealed record InRelation(Key<Faction> Faction, Key<RelationKind> Kind) : Condition;

/// <summary>What was told is of a war or pact of this kind that has all of these in it.</summary>
public sealed record ToldOfRelation(Key<RelationKind> Kind, Seq<Key<Faction>> With) : Condition;

/// <summary>Most of our mercs are of its people.</summary>
public sealed record SendsFirstEnvoy(Key<Faction> Faction) : Condition;

public sealed record AddFavour(Key<Faction> Faction, Amount By) : Effect;

public sealed record GiveFirst(Key<Faction> Faction, FirstTime What) : Effect;

public sealed record AllQuestsFrom(Key<Faction> Faction) : Effect;

/// <summary>What rows of content can ask of the factions, and do with them.</summary>
internal static class InContent
{
    public static void Add(Registry to)
    {
        to.Condition<LandIs>((reading, asked, _) => reading.HomeLand()?.Kind == asked.Kind);
        to.Condition<CountryIs>((reading, asked, _) => reading.HomeLand()?.Country == asked.Country);
        to.Condition<LikesUs>(Likes);
        to.Condition<SomebodyLikesUs>((reading, asked, nobody) => reading.Defs<Faction>().Any(faction => Likes(reading, new(faction.Key, asked.Step), nobody)));
        to.Condition<FactionsAreAtOdds>((reading, _, _) => reading.Relations().Any(relation => relation.IsRunning && reading.Def(relation.Kind).IsConflict));
        to.Condition<MayCollect>((reading, asked, _) => reading.FactionsAreOpen() && reading.BondWith(asked.Faction).MayRaid && reading.IsInDebtTo(asked.Faction));
        to.Condition<InRelation>((reading, asked, _) => reading.RunningOf(asked.Faction)?.Kind == asked.Kind);
        to.Condition<ToldOfRelation>((reading, asked, cast) => RelationOf(cast.Told) is { } told && reading.Relation(told) is { } relation && relation.Kind == asked.Kind && asked.With.All(relation.Has));
        to.Condition<SendsFirstEnvoy>((reading, asked, _) => reading.FirstEnvoyFrom() == asked.Faction);
        to.Effect<AddFavour>((change, add, _, why) => change.AddFavour(add.Faction, add.By, why));
        to.Effect<GiveFirst>((change, give, _, _) => change.GiveFirst(give.Faction, give.What));
        to.Effect<AllQuestsFrom>((change, all, _, _) => change.AllQuestsFrom(all.Faction));
        to.Check<GiveFirst>((_, give) => give.What.Kind is FirstKind.Recruit or FirstKind.Gift ? ["such a one comes only once it is ready, and no row knows when."] : []);
    }

    /// <summary>That of most of our mercs. None: we have nobody.</summary>
    internal static Key<Faction>? FirstEnvoyFrom(this Reading reading) => reading.Mercs().GroupBy(unit => reading.Unit(unit).People).OrderByDescending(people => people.Count()).ThenBy(people => people.Key)
        .Select(people => (Key<Faction>?)reading.Defs<Faction>().Single(faction => faction.People == people.Key).Key).FirstOrDefault();

    private static Id<Relation>? RelationOf(Fact? told) => told switch
    {
        RelationBrews brews => brews.Relation,
        RelationDue due => due.Relation,
        RelationOver over => over.Relation,
        RelationBegan began => began.Relation,
        _ => null,
    };

    private static bool Likes(Reading reading, LikesUs asked, Cast nobody)
    {
        if (!reading.FactionsAreOpen()) return false;
        FavourStep now = reading.StepOf(asked.Faction), step = reading.Def(asked.Step);
        return now == step || step.From >= Amount.Zero && now.From >= step.From;
    }
}
