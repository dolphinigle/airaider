using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;

namespace Misfits.Quests;

/// <summary>An event lays something on the quests, from this week's board on.</summary>
/// <param name="Weeks">With this one.</param>
public sealed record BeginQuestCondition(Key<QuestCondition> What, int Weeks) : Effect
{
    public Key<Land>? Land { get; init; }
    public Key<Country>? Country { get; init; }
    public Key<EnemyKind>? Enemy { get; init; }
    public Amount Favour { get; init; }
}

/// <summary>What lies on the quests, and on which.</summary>
public static class Lying
{
    /// <summary>Now, the oldest first. What ended with the last week is still written down until the board is dealt, and touches nobody who comes before.</summary>
    public static Seq<LyingOn> LyingOnQuests(this Reading reading) => reading.Of(QuestState.Lying.Table).Values.Where(one => one.LastWeek >= reading.Week()).ToSeq();

    /// <summary>Whether quests lead to this enemy yet (D-1103 point 4780).</summary>
    public static bool IsOpen(this Reading reading, Key<EnemyKind> enemy) => reading.OpenPlaces().Any(place => place.Enemy == enemy);

    /// <summary>Whether quests lead to this land yet.</summary>
    public static bool IsOpen(this Reading reading, Key<Land> land) => reading.OpenPlaces().Any(place => place.Land == land);

    private static IEnumerable<Place> OpenPlaces(this Reading reading) => reading.WorldLevel() is var level ? reading.Defs<Place>().Where(place => place.From <= level) : [];

    public static void Lay(this Change change, LyingOn what)
    {
        (LiesOn on, bool land, bool country, bool enemy) = (change.Now.Def(what.What).On, what.Land is not null, what.Country is not null, what.Enemy is not null);
        if ((land, country, enemy) != (on == LiesOn.Land, on == LiesOn.Country, on == LiesOn.Enemy)) throw new InvalidOperationException($"{what.What} lies on {on}, and not on what is given: {what}.");
        change.Put(QuestState.Lying, change.NewId<LyingOn>(), what);
    }

    /// <summary>A fight at home is in no land.</summary>
    internal static bool Touches(this Reading reading, LyingOn what, Place place, Origin origin) => reading.Def(what.What).On switch
    {
        LiesOn.All => true,
        LiesOn.Enemy => place.Enemy == what.Enemy,
        LiesOn.Land => origin != Origin.AtHome && place.Land == what.Land,
        LiesOn.Country => origin != Origin.AtHome && place.Country == what.Country,
        _ => throw new ArgumentOutOfRangeException(nameof(what)),
    };

    internal static void Add(Registry to)
    {
        to.Effect<BeginQuestCondition>((change, begin, _, _) =>
            change.Lay(new(begin.What, change.Now.Week() + begin.Weeks - 1) { Land = begin.Land, Country = begin.Country, Enemy = begin.Enemy, Favour = begin.Favour }));
        to.Check<BeginQuestCondition>((reading, begin) => begin.Weeks < 1 ? ["it lasts at least a week."]
            : (reading.Def(begin.What).On == LiesOn.Land) != (begin.Land is not null) || (reading.Def(begin.What).On == LiesOn.Enemy) != (begin.Enemy is not null) || (reading.Def(begin.What).On == LiesOn.Country) != (begin.Country is not null)
                ? ["it needs what it lies on, and nothing else."] : []);
    }

    internal static void EndThoseOver(Change change)
    {
        foreach ((Id<LyingOn> id, LyingOn one) in change.Now.Of(QuestState.Lying.Table))
            if (one.LastWeek < change.Now.Week()) change.Drop(QuestState.Lying, id);
    }
}
