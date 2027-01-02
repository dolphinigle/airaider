using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>What the newspaper still has to tell. Each fact it listens to waits here, and brings what it brings only when it is told.</summary>
internal static class NewsToCome
{
    /// <param name="IsNews">None: always.</param>
    private sealed record Ear(Type Of, Action<Registry> Listen, Func<Reading, Fact, Rank> Rank, Func<Reading, Fact, bool> IsStillSo, Func<Change, Fact, Telling?, IEnumerable<Deed>> Brings, Func<Reading, Fact, bool>? IsNews);

    private static readonly Index<string, (string Fact, Event Row)> RowsAfter = new("events by the fact they tell of",
        reading => from row in reading.Defs<Event>() from fact in row.After.OfType<Told>().Select(told => told.Fact).Distinct() select (fact, row), one => one.Fact);

    private static readonly Ear[] Ears =
    [
        For<RaidCame>(Rank.Must, (reading, came) => reading.Quest(came.Card) is not null, (change, came, _) => Brought.ByRaid(change, came.Card)),
        For<CollectorsCame>(Rank.Must, (reading, came) => reading.Quest(came.Card) is not null, (change, came, _) => Brought.ByRaid(change, came.Card)),
        For<UnitRanAway>(Rank.Must, (reading, ran) => reading.Quest(ran.Card) is not null),
        For<FortFell>(Rank.Must, (_, _) => true, Raids.Plunder),
        For<BuildingBuilt>((reading, built) => Brought.IsEmbassy(reading, built.Building) ? Rank.EmbassyOpens : Rank.BuildingOpens, (reading, built) => reading.Standing(built.Building) is not null, (change, built, _) => Brought.ByOpening(change, built), OpensWithNews),
        For<TierReached>((reading, reached) => reading.IsFirstReached(reached.Tier) ? Rank.Must : Rank.NewTier, (reading, reached) => reading.TiersWaiting().Contains(reached.Tier), (change, reached, _) => Brought.ByTier(change, reached)),
        For<FirstReady>((_, ready) => ready.What.Kind == FirstKind.MayRaid ? Rank.MayRaid : Rank.FirstTime, (reading, ready) => reading.FirstsWaiting().Contains((ready.Faction, ready.What)), Brought.ByFaction),
        For<RelationBrews>(Rank.Brewing, (reading, brews) => reading.Relation(brews.Relation)?.Stage == RelationStage.Brewing),
        For<RelationDue>(Rank.Begins, (reading, due) => reading.Relation(due.Relation)?.Stage == RelationStage.Due, (change, due, _) => Brought.ByBeginning(change, due)),
        For<RelationOver>(Rank.Ends, (reading, over) => reading.Relation(over.Relation)?.Stage == RelationStage.Ending, (change, over, _) => Brought.ByEnding(change, over)),
        For<EpithetEarned>(Rank.Epithet, (reading, earned) => reading.IsHere(earned.Unit), isNews: (_, earned) => earned.IsFirst),
        For<WeddingDue>((reading, due) => reading.Avatar() is { } you && (due.A == you || due.B == you) ? Rank.OfYou : Rank.Wedding, (reading, due) => reading.StillDue(due.A, due.B), (change, due, _) => Brought.ByWedding(change, due)),
        For<ExpectingDue>(Rank.Child, (reading, due) => reading.StillDue(due.Child), (change, due, _) => Brought.ByChild(change, due.Child)),
        For<BirthDue>(Rank.Child, (reading, due) => reading.StillDue(due.Child), (change, due, _) => Brought.ByChild(change, due.Child)),
        For<BirthdayDue>(Rank.Child, (reading, due) => reading.StillDue(due.Child), (change, due, _) => Brought.ByChild(change, due.Child)),
        For<ReturnDue>(Rank.Child, (reading, due) => reading.StillDue(due.Child), (change, due, _) => Brought.ByChild(change, due.Child)),
    ];

    /// <summary>All events that tell of such a fact.</summary>
    public static IEnumerable<Event> RowsFor(this Reading reading, Fact fact) => reading.At(RowsAfter, fact.GetType().Name).Select(one => one.Row);

    /// <summary>In the order in which they will be told: the player's own wedding, then by week, and within one by what it is.</summary>
    public static IEnumerable<(Id<Waiting> Id, Waiting News)> Queue(this Reading reading) => reading.Of(EventState.Queue.Table).Select(row => (row.Key, row.Value))
        .OrderBy(row => row.Value.Rank <= Rank.OfYou ? 0 : row.Value.Since).ThenBy(row => row.Value.Rank).ThenBy(row => row.Key);

    public static bool IsStillSo(this Reading reading, Fact fact) => EarFor(fact).IsStillSo(reading, fact);

    /// <summary>What comes with it, whether or not there is a story for it.</summary>
    public static IEnumerable<Deed> Bring(this Change change, Fact fact, Telling? telling) => EarFor(fact).Brings(change, fact, telling);

    public static void Add(Registry to)
    {
        foreach (Ear ear in Ears) ear.Listen(to);
    }

    private static void Hear(Change change, Fact fact)
    {
        Ear ear = EarFor(fact);
        if (ear.IsNews?.Invoke(change.Now, fact) == false) return;
        change.Put(EventState.Queue, change.NewId<Waiting>(), new(fact, change.Now.Week(), ear.Rank(change.Now, fact)));
    }

    /// <summary>Some buildings open with an event. One that was torn down and built again is no news.</summary>
    private static bool OpensWithNews(Reading reading, BuildingBuilt built) =>
        reading.RowsTelling(built).ToArray() is { Length: > 0 } rows && !rows.Any(row => reading.LastTold(row.Key) is not null);

    private static IEnumerable<Event> RowsTelling(this Reading reading, Fact fact) => reading.RowsFor(fact).Where(row => reading.Holds(row.After, Cast.Of(fact)));

    private static Ear EarFor(Fact fact) => Ears.First(ear => ear.Of == fact.GetType());

    private static Ear For<T>(Rank rank, Func<Reading, T, bool> isStillSo, Func<Change, T, Telling?, IEnumerable<Deed>>? brings = null, Func<Reading, T, bool>? isNews = null) where T : Fact =>
        For((_, _) => rank, isStillSo, brings, isNews);

    private static Ear For<T>(Func<Reading, T, Rank> rank, Func<Reading, T, bool> isStillSo, Func<Change, T, Telling?, IEnumerable<Deed>>? brings = null, Func<Reading, T, bool>? isNews = null) where T : Fact => new(
        typeof(T), to => to.Hear<T>(Hear), (reading, fact) => rank(reading, (T)fact), (reading, fact) => isStillSo(reading, (T)fact),
        (change, fact, telling) => brings?.Invoke(change, (T)fact, telling) ?? [], isNews is null ? null : (reading, fact) => isNews(reading, (T)fact));
}
