using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Relations.Tests;

public sealed class FamilyTests
{
    private readonly TestGame _game = Company.New();

    [Fact]
    public void EveryTieIsReadOffTheTree()
    {
        Id<Unit> ann = Woman(), mother = Woman(), father = Man(), grandmother = Woman(), aunt = Woman(), brother = Man(), cousin = Man(), daughter = Woman(), grandson = Man(), niece = Woman(), greatAunt = Woman(), ancestor = Man(), stranger = Man();
        _game.IsParentOf(ancestor, grandmother, greatAunt);
        _game.IsParentOf(grandmother, mother, aunt);
        _game.IsParentOf(mother, ann, brother);
        _game.IsParentOf(father, ann);
        _game.IsParentOf(aunt, cousin);
        _game.IsParentOf(ann, daughter);
        _game.IsParentOf(daughter, grandson);
        _game.IsParentOf(brother, niece);
        foreach ((Id<Unit> who, string tie) in new[]
        {
            (mother, "parent"), (father, "parent"), (grandmother, "grandparent"), (aunt, "parent-s-sibling"), (brother, "sibling"), (cousin, "cousin"), (daughter, "child"), (grandson, "grandchild"), (niece, "sibling-s-child"),
            (greatAunt, "further"), (ancestor, "further"),
        })
        {
            Assert.Equal(new Key<Tie>(tie), _game.Now.KinTie(who, ann));
            Assert.False(_game.Now.MayPair(who, ann));
        }
        Assert.Null(_game.Now.KinTie(stranger, ann));
        // Only what they have in common makes family: her parents are none to each other.
        Assert.Null(_game.Now.KinTie(father, mother));
        Assert.True(_game.Now.MayPair(father, mother));
        Assert.Equal(11, _game.Now.RelativesOf(ann).Count);
        // Whoever leaves stays on it.
        _game.Do(change => change.Leave(mother, Departure.Sold));
        Assert.Equal(new Key<Tie>("grandparent"), _game.Now.KinTie(mother, daughter));
        _game.SaveAndLoad();
        Assert.Equal(new Key<Tie>("cousin"), _game.Now.KinTie(cousin, ann));
    }

    [Fact]
    public void WhoCanBeACouple()
    {
        Id<Unit> child = Woman(), mother = Woman(), stepfather = Man(), stepbrother = Man(), before = Man(), after = Man(), thrall = _game.Comes(Standing.Thrall, Gender.Man), another = _game.Comes(Standing.Thrall, Gender.Woman), captive = _game.Comes(Standing.Captive, Gender.Man);
        _game.IsParentOf(mother, child);
        _game.IsParentOf(stepfather, stepbrother);
        _game.Do(change => change.Marry(mother, stepfather));
        Assert.True(_game.Now.MayPair(child, before));
        _game.Do(change =>
        {
            Id<Person> person = change.Now.PersonOf(child)!.Value;
            change.Put(RelationState.Kin, person, change.Now.Person(person) with { SentAway = 10 });
        });
        foreach ((Id<Unit> unit, int joined) in new[] { (before, 10), (after, 11), (thrall, 11), (stepfather, 11), (stepbrother, 11) }) _game.Becomes(unit, who => who with { Joined = joined });
        // A step-parent who has left is one all the same.
        foreach (Id<Unit> no in new[] { child, mother, stepfather, stepbrother, before, captive }) Assert.False(_game.Now.MayPair(child, no) || _game.Now.MayPair(no, child));
        foreach (Id<Unit> yes in new[] { after, thrall }) Assert.True(_game.Now.MayPair(child, yes) && _game.Now.MayPair(yes, child));
        Assert.False(_game.Now.MayPair(thrall, another));
        _game.Do(change => change.Leave(mother, Departure.Dismissed));
        Assert.False(_game.Now.MayPair(child, stepbrother));
        Assert.False(_game.Now.MayPair(child, mother));
    }

    [Fact]
    public void NowAndThenSomebodyNewIsFamily()
    {
        Dictionary<string, int> found = [];
        const int Rounds = 14, Newcomers = 60;
        int could = 0;
        for (int round = 0; round < Rounds; round++)
        {
            TestGame game = _game.Copy();
            game.Do(change =>
            {
                for (int number = 0; number < round * 1000; number++) change.NewId<Unit>();
            });
            for (int number = 0; number < Newcomers; number++)
            {
                Seq<Id<Unit>> here = game.Now.Mercs();
                Id<Unit> unit = default;
                Standing standing = number % 4 == 0 ? Standing.Captive : Standing.Merc;
                Seq<Fact> told = game.Do(change =>
                {
                    unit = change.Make(new(standing, Line.Of("test/from")));
                    change.Join(unit, standing, standing == Standing.Merc ? Arrival.Hired : Arrival.Captured);
                });
                Unit who = game.Now.Unit(unit);
                if (here.Any(merc => game.Now.Unit(merc).People == who.People && game.Now.Unit(merc).NameList == who.NameList)) could++;
                if (told.OfType<KinFound>().Select(kin => (kin.Of, kin.Tie)).Concat(told.OfType<KinInChains>().Select(kin => (kin.Of, kin.Tie))).ToArray() is not [(Id<Unit> of, Key<Tie> tie)]) continue;
                found[tie.Name] = found.GetValueOrDefault(tie.Name) + 1;
                Unit merc = game.Now.Unit(of);
                Assert.Equal((tie, who.People, who.NameList, merc.Name.Family), (game.Now.KinTie(unit, of), merc.People, merc.NameList, who.Name.Family));
                Assert.Equal(standing == Standing.Captive, told.OfType<KinInChains>().Any());
            }
            AssertWhole(game);
            for (int week = 0; week < 40; week++)
            {
                game.MeetAWeek();
                AssertNoForbiddenCouple(game);
            }
        }
        Assert.InRange((double)found.Values.Sum() / could, 0.05, 0.11);
        Assert.Equal("sibling", found.MaxBy(tie => tie.Value).Key);
        Assert.True(found.Count >= 5, string.Join(", ", found));
    }

    [Fact]
    public void WhoseFamilyIsHeldHereMindsUntilTheyAreFree()
    {
        Id<Unit> ann = Woman(), brother = _game.Comes(Standing.Captive, Gender.Man);
        _game.IsParentOf(_game.Comes(Gender.Woman), ann, brother);
        _game.Do(RelationsModule.PeopleMeet);
        Assert.True(_game.Feels(ann, "kin-in-chains"));
        _game.Do(change => change.ChangeStanding(brother, Standing.Merc));
        _game.Do(RelationsModule.PeopleMeet);
        Assert.False(_game.Feels(ann, "kin-in-chains"));
    }

    /// <summary>A man and a woman at most are anybody's parents, and nobody is their own ancestor.</summary>
    private static void AssertWhole(TestGame game)
    {
        foreach ((Id<Person> id, Person person) in game.Now.Of(RelationState.Kin.Table))
        {
            Assert.Equal(person.Unit is null, person.Outside is not null);
            Assert.Equal(person.Parents.Count, person.Parents.Select(game.Now.GenderOf).Distinct().Count());
            HashSet<Id<Person>> above = [];
            Queue<Id<Person>> next = new(person.Parents);
            while (next.TryDequeue(out Id<Person> one))
                if (above.Add(one)) foreach (Id<Person> parent in game.Now.Person(one).Parents) next.Enqueue(parent);
            Assert.DoesNotContain(id, above);
        }
    }

    private static void AssertNoForbiddenCouple(TestGame game)
    {
        PairOf[] couples = [.. game.Now.Of(RelationState.Pairs.Table).Where(row => row.Value.IsCouple).Select(row => row.Key)];
        Assert.All(couples, two => Assert.True(game.Now.MayPair(two.First, two.Second), $"{two} may not be a couple."));
        Assert.Distinct(couples.SelectMany(two => new[] { two.First, two.Second }));
    }

    private Id<Unit> Woman() => _game.Comes(Gender.Woman);

    private Id<Unit> Man() => _game.Comes(Gender.Man);
}
