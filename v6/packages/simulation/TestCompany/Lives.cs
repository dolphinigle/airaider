using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Stock;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.TestCompany;

/// <summary>For whoever listens to people's lives: what the newspaper said, whose child somebody is, who made what. It is made so, without its weeks.</summary>
public static class Lives
{
    /// <summary>The newspaper tells of this, with whatever story.</summary>
    public static Id<NewsStory> IsInThePaper(this TestGame game, Fact of, Id<Unit>? a = null) => game.Tells(game.Now.Defs<Event>()[0].Key, of, a, b: null);

    /// <summary>The newspaper has the first story of this event, with these two in it.</summary>
    public static Id<NewsStory> IsInThePaper(this TestGame game, Key<Event> row, Id<Unit>? a, Id<Unit>? b) => game.Tells(row, of: null, a, b);

    /// <summary>The card is there because of them, and the newspaper told of it.</summary>
    public static Id<NewsStory> CameWith(this TestGame game, Id<Quest> card, Threat threat, Fact told)
    {
        game.Do(change => change.Put(EventState.Threats, card, threat));
        return game.IsInThePaper(told);
    }

    /// <summary>They get this epithet too, and are called so.</summary>
    public static void IsCalled(this TestGame game, Id<Unit> unit, Key<Epithet> epithet, string nickname) =>
        game.Do(change => change.Put(EpithetState.Earned, unit, new([.. change.Now.OwnEpithetsOf(unit).All, new(epithet, change.Now.Week(), new NicknameFromAi(nickname))], Picked: null)));

    /// <summary>The company has made them before.</summary>
    public static void HasMade(this TestGame game, params string[] goods) => game.Do(change =>
    {
        foreach (string good in goods) change.Put(WorkState.MadeSoFar, new(good), new(change.Now.Week(), Amount.Of(1)));
    });

    /// <summary>They worked there this week, and one of this good was made.</summary>
    public static void Made(this TestGame game, Key<BuildingKind> at, Key<Good> good, params Id<Unit>[] hands) => game.Do(change => change.Put(WorkState.Done, at, new(
        Amount.Zero, Share.All, Amount.Zero, hands.Select(unit => new WorkerPart(unit, new("cooking"), Amount.Zero)).ToSeq(), [new(at, Holdings.Of(good), Amount.Of(1))], [])));

    public static void HasNoFamily(this TestGame game) => game.Do(change => change.All(RelationState.Kin, ImmutableSortedDictionary<Id<Person>, Person>.Empty));

    public static void IsParentOf(this TestGame game, Id<Unit> parent, params Id<Unit>[] children) => game.Do(change =>
    {
        foreach (Id<Unit> child in children)
        {
            (Id<Person> person, Id<Person> above) = (change.PlaceOnTree(child), change.PlaceOnTree(parent));
            change.Put(RelationState.Kin, person, change.Now.Person(person) with { Parents = [.. change.Now.Person(person).Parents, above] });
        }
    });

    private static Id<NewsStory> Tells(this TestGame game, Key<Event> row, Fact? of, Id<Unit>? a, Id<Unit>? b)
    {
        Id<NewsStory> story = default;
        game.Do(change =>
        {
            story = change.NewId<NewsStory>();
            change.Put(EventState.Told, story, new(story, change.Now.Week(), row, 1) { Of = of, A = a, B = b });
            change.Tell(new EventCame(story));
        });
        return story;
    }
}
