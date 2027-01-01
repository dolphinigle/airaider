using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>What two people are or were to each other, and the week's story for those it names.</summary>
internal static class BetweenPeople
{
    public static void Add(Registry to)
    {
        to.Hear<StatusChanged>((change, changed) =>
        {
            if (WhatTheyBecame(changed) is { } became) Both(change, became, changed.A, changed.B);
        });
        to.Hear<FellInLove>((change, fell) => Both(change, Happening.FellInLove, fell.A, fell.B));
        to.Hear<MadeUp>((change, made) => Both(change, Happening.MadeUp, made.A, made.B));
        to.Hear<GotEngaged>((change, got) => Both(change, Happening.Engaged, got.A, got.B));
        to.Hear<GotMarried>((change, got) => Both(change, Happening.Married, got.A, got.B, change.Now.StoryThisWeek<WeddingDue>()));
        to.Hear<BrokeUp>((change, broke) => Both(change, Happening.BrokeUp, broke.Leaver, broke.Left));
        to.Hear<Divorced>((change, parted) => Both(change, Happening.Divorced, parted.Leaver, parted.Left));
        to.Hear<ChildBorn>((change, born) => Both(change, Happening.ChildBorn, born.Parents.First, born.Parents.Second, change.Now.StoryThisWeek<BirthDue>()));
        to.Hear<KinFound>((change, found) => change.Remember(Happening.KinFound,
            [Towards(change.Now, found.Newcomer, RoleIn.Subject, found.Of), Towards(change.Now, found.Of, RoleIn.Subject, found.Newcomer)]));
        to.Hear<KinInChains>((change, found) => change.Remember(Happening.KinInChains,
            [Towards(change.Now, found.Captive, RoleIn.Subject, found.Of), Towards(change.Now, found.Of, RoleIn.Close, found.Captive)]));
        to.Hear<EventCame>(Tell);
    }

    /// <summary>What one relative is to the other, as it is said of somebody close.</summary>
    internal static Closeness? TieOf(this Reading reading, Id<Unit> who, Id<Unit> to) => reading.KinTie(who, to) is { } tie ? new(Bond: null, tie) : null;

    /// <summary>The story that told of such a thing this week: of each there is at most one.</summary>
    internal static Id<NewsStory>? StoryThisWeek<T>(this Reading reading) where T : Fact => reading.StoriesOf(reading.Week()).FirstOrDefault(story => story.Of is T)?.Id;

    private static void Both(Change change, Happening what, Id<Unit> one, Id<Unit> other, Id<NewsStory>? story = null) =>
        change.Remember(what, [new(one, RoleIn.Subject), new(other, RoleIn.Subject)], memory => memory with { Story = story });

    private static Witness Towards(Reading reading, Id<Unit> unit, RoleIn role, Id<Unit> other) => new(unit, role) { Tie = reading.TieOf(other, unit) };

    /// <summary>None: it grew less, or is too little to remember.</summary>
    private static Happening? WhatTheyBecame(StatusChanged changed) => (changed.To > changed.From, changed.To) switch
    {
        (true, Status.GoodFriends) => Happening.GoodFriends,
        (true, Status.BestFriends) => Happening.BestFriends,
        (false, Status.SwornEnemies) => Happening.SwornEnemies,
        _ => null,
    };

    /// <summary>Whoever the week's story names remembers it, but where the thing itself is a memory already.</summary>
    private static void Tell(Change change, EventCame came)
    {
        NewsStory story = change.Now.NewsStory(came.Story)!;
        if (story.Of is EpithetEarned earned) Illustrate(change, earned, story.Id);
        if (story.Of is WeddingDue or BirthDue or ReturnDue or EpithetEarned or UnitRanAway) return;
        Seq<Witness> cast = [.. from who in new[] { story.A, story.B } where who is not null select new Witness(who.Value, RoleIn.Subject)];
        if (cast.Count > 0) change.Remember(Happening.InTheNews, cast, memory => memory with { Story = story.Id });
    }

    /// <summary>The news of an epithet can come weeks later: then its memory gets its picture.</summary>
    private static void Illustrate(Change change, EpithetEarned earned, Id<NewsStory> story)
    {
        foreach ((int week, Memory memory, _) in change.Now.LivedBy(earned.Unit))
            if (memory.About == new AboutEpithet(earned.Epithet)) change.Rewrite(week, memory, memory with { Story = story });
    }
}
