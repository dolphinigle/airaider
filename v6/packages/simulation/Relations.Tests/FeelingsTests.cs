using Misfits.Calendar;
using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Relations.Tests;

public sealed class FeelingsTests
{
    private readonly TestGame _game = Company.New();

    [Fact]
    public void ChemistryIsWhatTheyShareAndASparkThatNeverChanges()
    {
        Id<Unit>[] all = [.. Enumerable.Range(0, 12).Select(_ => _game.Comes(Gender.Man))];
        (Id<Unit> A, Id<Unit> B)[] pairs = [.. from a in all from b in all where a.CompareTo(b) < 0 select (a, b)];
        int[] sparks = [.. pairs.Select(pair => Alone(pair.A, pair.B))];
        Assert.All(sparks, spark => Assert.InRange(spark, -5, 5));
        Assert.InRange(sparks.Average(), -0.7, 0.7);
        Assert.Equal(sparks, pairs.Select(pair => Alone(pair.B, pair.A)));
        _game.SaveAndLoad();
        Assert.Equal(sparks, pairs.Select(pair => Alone(pair.A, pair.B)));

        // Both kind, both of one people, one diligent and one lazy: 3 + 1 - 3.
        foreach (((Id<Unit> a, Id<Unit> b), int spark) in pairs.Zip(sparks))
        {
            _game.IsOnly(a, "kind", "diligent");
            _game.IsOnly(b, "kind", "lazy");
            Key<People> people = _game.Now.Unit(b).People, was = _game.Now.Unit(a).People;
            _game.Becomes(a, who => who with { People = people });
            Feeling feeling = _game.Now.Between(a, b);
            Assert.Equal((spark + 1, 3), (feeling.Chemistry, feeling.Why.Count));
            _game.Becomes(a, who => who with { People = was });
            _game.IsOnly(a);
            _game.IsOnly(b);
        }

        // Without a trait, a people or a background in common there is nothing but the spark.
        int Alone(Id<Unit> a, Id<Unit> b) => _game.Now.Between(a, b).Chemistry - (_game.Now.Unit(a).People == _game.Now.Unit(b).People ? 1 : 0);
    }

    [Fact]
    public void ACoupleHasMoreChemistryAndAFormerOneLessAndItNeverGoesBeyondTen()
    {
        (Id<Unit> a, Id<Unit> b) = (_game.Comes(Gender.Man), _game.Comes(Gender.Woman));
        int before = _game.Now.Between(a, b).Chemistry;
        _game.Are(a, b, _game.Lovers());
        Assert.Equal(before + 1, _game.Now.Between(a, b).Chemistry);
        _game.Are(a, b, new() { Romance = new(RomanceStage.FormerLovers, 0) });
        Assert.Equal(before - 2, _game.Now.Between(a, b).Chemistry);
        foreach (Id<Unit> one in new[] { a, b }) _game.IsOnly(one, "kind", "diligent", "brave", "honest", "calm", "humble");
        Assert.Equal(10, _game.Now.Between(a, b).Chemistry);
        _game.IsOnly(b, "cruel", "lazy", "craven", "deceitful", "wrathful", "proud");
        Assert.Equal(-10, _game.Now.Between(a, b).Chemistry);
    }

    [Fact]
    public void AnOpinionIsWhatTheyAreAndWhatIsLeftOfTheirMeetings()
    {
        (Id<Unit> ann, Id<Unit> bob, Id<Unit> mother, Id<Unit> aunt, Id<Unit> grandmother) =
            (_game.Comes(Gender.Woman), _game.Comes(Gender.Man, "kind"), _game.Comes(Gender.Woman), _game.Comes(Gender.Woman), _game.Comes(Gender.Woman));
        _game.IsParentOf(grandmother, mother, aunt);
        _game.IsParentOf(mother, ann);
        _game.IsParentOf(aunt, bob);
        while (_game.Now.Week() < 9) _game.Do(CalendarModule.WeekTurns);
        // Cousins 10, he is kind 5, a good meeting now 6 and one of eight weeks ago 4.
        _game.Are(ann, bob, new() { Meetings = [new(1, Company.Much(6), MetAt.Fort), new(9, Company.Much(6), MetAt.Fort)] });
        Assert.Equal(Company.Much(25), _game.Now.OpinionOf(ann, bob));
        Assert.Equal(_game.Now.OpinionOf(ann, bob), _game.Now.OpinionOf(bob, ann));
    }

    [Fact]
    public void LooksCountForThoseWhoLookAtThem()
    {
        (Id<Unit> man, Id<Unit> woman, Id<Unit> gay, Id<Unit> asexual) = (_game.Comes(Gender.Man, "very-handsome", "straight"), _game.Comes(Gender.Woman, "ugly", "straight"), _game.Comes(Gender.Man, "gay"), _game.Comes(Gender.Woman, "asexual"));
        Assert.Equal(Amount.Of(20 - 10), _game.Now.OpinionOf(man, woman));
        Assert.Equal(Amount.Of(20), _game.Now.OpinionOf(man, gay));
        Assert.Equal(Amount.Zero, _game.Now.OpinionOf(woman, gay));
        Assert.Equal(Amount.Zero, _game.Now.OpinionOf(man, asexual));
        Assert.Equal(Amount.Of(20), _game.Now.OpinionOf(man, _game.Comes(Gender.Man, "bisexual")));
    }

    [Theory]
    [InlineData(6, 0, 6)]
    [InlineData(6, 8, 4)]
    [InlineData(-6, 12, -3)]
    [InlineData(6, 24, 0)]
    [InlineData(6, 40, 0)]
    public void AMeetingFadesEvenly(int worth, int weeksAgo, int left) => Assert.Equal(Amount.Of(left), _game.Now.The<RelationNumbers>().LeftOf(new(1, Amount.Of(worth), MetAt.Fort), 1 + weeksAgo));

    [Theory]
    [InlineData(40, Status.None, Status.GoodFriends)]
    [InlineData(31, Status.GoodFriends, Status.GoodFriends)]
    [InlineData(29, Status.GoodFriends, Status.Friends)]
    [InlineData(9, Status.Friends, Status.None)]
    [InlineData(15, Status.None, Status.None)]
    [InlineData(15, Status.Friends, Status.Friends)]
    [InlineData(15, Status.BestFriends, Status.Friends)]
    [InlineData(100, Status.Friends, Status.BestFriends)]
    [InlineData(-15, Status.Friends, Status.None)]
    [InlineData(-25, Status.Friends, Status.Rivals)]
    [InlineData(-20, Status.None, Status.Rivals)]
    [InlineData(-50, Status.SwornEnemies, Status.SwornEnemies)]
    [InlineData(-49, Status.SwornEnemies, Status.Rivals)]
    [InlineData(-9, Status.Rivals, Status.None)]
    [InlineData(20, Status.SwornEnemies, Status.Friends)]
    public void AStatusHoldsALittleBeyondWhereItBegan(int opinion, Status was, Status now) => Assert.Equal(now, _game.Now.The<RelationNumbers>().StatusAt(Amount.Of(opinion), was));
}
