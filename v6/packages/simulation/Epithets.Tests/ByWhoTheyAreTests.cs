using Misfits.Core;
using Misfits.Items;
using Misfits.Relics;
using Misfits.TestCompany;
using Misfits.Units;
using Xunit;
using static Misfits.Epithets.Tests.Doings;

namespace Misfits.Epithets.Tests;

/// <summary>The same for what somebody can, has and did besides.</summary>
public sealed class ByWhoTheyAreTests : EpithetCompany
{
    public static TheoryData<string> Masters => [.. Company.New().Now.Defs<Skill>().Select(skill => skill.Key.Name)];

    [Fact]
    public void ThereAre107() => Assert.Equal(
        [(DeedGroup.Quests, 16), (DeedGroup.Skills, 28), (DeedGroup.AgainstTheirNature, 18), (DeedGroup.Backgrounds, 38), (DeedGroup.LifeAtTheFort, 7)],
        _game.Now.Defs<Epithet>().GroupBy(epithet => epithet.Group).OrderBy(group => group.Key).Select(group => (group.Key, group.Count())));

    [Theory]
    [MemberData(nameof(Masters))]
    public void AMasterIsPastLevel20(string skill)
    {
        _game.HasOnly(_ann, (skill, 5, 21));
        _game.HasOnly(_ben, (skill, 5, 20));
        Assert.Equal([$"master-of-{skill}"], _game.Ends().Where(one => one.Unit == _ann || one.Unit == _ben).Select(one => one.Epithet.Name).Where(name => name.StartsWith("master", StringComparison.Ordinal)));
    }

    [Theory]
    [InlineData("never-good-at-it", 2, 16, 17)]
    [InlineData("the-genius", 5, 20, 21)]
    [InlineData("nothing-left-to-learn", 3, 15, 16)]
    public void OneLevelDecides(string epithet, double stars, int notYet, int enough)
    {
        (string, double, int)[] others = epithet == "nothing-left-to-learn" ? [("lore", 5, 20), ("survival", 1, 12)] : [("lore", 5, 21)];
        _game.HasOnly(_ann, [("cooking", stars, notYet), .. others]);
        Assert.DoesNotContain(epithet, _game.EndsWith(_ann));
        _game.HasOnly(_ann, [("cooking", stars, enough), .. others]);
        Assert.Contains(epithet, _game.EndsWith(_ann));
    }

    [Theory]
    [InlineData(3, true)]
    [InlineData(3.5, false)]
    public void ALateBloomerCameWithLittle(double stars, bool isEarned)
    {
        Id<Unit> dan = Came();
        _game.HasOnly(dan, ("cooking", 4.5, 1));
        Assert.DoesNotContain("late-bloomer", _game.EndsWith(dan));
        _game.HasOnly(dan, ("cooking", 5, 1));
        Assert.Equal(isEarned, _game.EndsWith(dan).Contains("late-bloomer"));

        // As many as it takes until one comes with just these.
        Id<Unit> Came()
        {
            while (true)
                if (_game.Joins(Standing.Merc) is var unit && _game.Now.DeedsOf(unit)!.BestStar == Company.Stars(stars)) return unit;
        }
    }

    [Fact]
    public void AJackOfAllTrades()
    {
        _game.HasOnly(_ann, [.. Many(5, 5, 18), ("lore", 5, 17)]);
        Assert.DoesNotContain("jack-of-all-trades", _game.EndsWith(_ann));
        _game.HasOnly(_ann, Many(6, 5, 18));
        Assert.Contains("jack-of-all-trades", _game.EndsWith(_ann));
    }

    [Fact]
    public void TheWrongTalent()
    {
        _game.HasOnly(_ann, ("cooking", 5, 20), ("lore", 4, 20));
        Assert.DoesNotContain("the-wrong-talent", _game.EndsWith(_ann));
        _game.HasOnly(_ann, ("cooking", 5, 19), ("lore", 4, 20));
        Assert.Contains("the-wrong-talent", _game.EndsWith(_ann));
    }

    [Fact]
    public void TooMuchTalent()
    {
        _game.HasOnly(_ann, Many(4, 5, 1));
        Assert.DoesNotContain("too-much-talent", _game.EndsWith(_ann));
        _game.HasOnly(_ann, Many(5, 5, 1));
        Assert.Contains("too-much-talent", _game.EndsWith(_ann));
    }

    [Fact]
    public void TheShowOffHasThreeOthers()
    {
        _game.IsOnly(_ann, "humble");
        _game.HasOnly(_ann, ("cooking", 4, 1), ("lore", 4, 1));
        Assert.DoesNotContain("the-show-off", _game.EndsWith(_ann));
        _game.HasOnly(_ann, ("cooking", 5, 21), ("lore", 5, 21));
        // Those of this very week count too.
        Assert.Equal("the-show-off", _game.EndsWith(_ann)[^1]);
    }

    [Fact]
    public void AllTheory()
    {
        _game.IsOnly(_ann, "brave");
        _game.IsOnly(_ben, "brave");
        _game.ComesHome(Quest(Hard, _ben));
        _game.HasOnly(_ann, ("melee", 5, 19));
        _game.HasOnly(_ben, ("melee", 5, 20));
        Assert.DoesNotContain(_game.Ends(), one => one.Epithet.Name == "all-theory");
        _game.HasOnly(_ann, ("melee", 5, 20));
        Assert.Contains("all-theory", _game.EndsWith(_ann));
    }

    [Fact]
    public void JustOneMore()
    {
        _game.IsOnly(_ann, "temperate");
        Item changing = TheItem(use => use is UseOnSomebody { ChangesThem: true }), teaching = TheItem(use => use is GivesXp);
        Uses(9, changing);
        Uses(5, teaching);
        Assert.DoesNotContain("just-one-more", _game.EndsWith(_ann));
        Uses(1, changing);
        Assert.Contains("just-one-more", _game.EndsWith(_ann));

        Item TheItem(Func<Use, bool> does) => new(_game.Now.Defs<ItemKind>().First(item => does(item.Does)).Key);
        void Uses(int times, Item item) => _game.Do(change =>
        {
            for (int time = 0; time < times; time++) change.Tell(new ItemUsed(item, new AtUnit(_ann)));
        });
    }

    [Fact]
    public void ARelicMadeForThem()
    {
        _game.Do(change => change.Build(new("reliquary")));
        _game.HasOnly(_ann, [.. _game.Now.Defs<Skill>().Select(skill => (skill.Key.Name, 1.0, 1))]);
        Wears(relic => relic.Effects.Count(effect => effect.Star == Star.Highest) == 2);
        Assert.DoesNotContain("made-for-them", _game.EndsWith(_ann));
        Wears(relic => relic.Effects.Count == 3 && relic.Effects.All(effect => effect.Star == Star.Highest && _game.Now.Serves(effect, _ann)));
        Assert.Contains("made-for-them", _game.EndsWith(_ann));

        void Wears(Func<Relic, bool> like)
        {
            Relic? made = null;
            _game.Do(change =>
            {
                Dice dice = change.Dice("test");
                while (made is null || !like(made)) made = change.Now.Relic(change.MakeRelic(dice, Star.Highest, Amount.Of(20_000), Line.Of("test/from")));
                change.OpenRelic(made.Id);
            });
            _game.Must(new GiveRelic(made!.Id, _ann));
        }
    }

    [Theory]
    [InlineData("the-rental", "calm", 50)]
    [InlineData("for-rent", "proud", 20)]
    public void OnLoanAgainAndAgain(string epithet, string trait, int times)
    {
        _game.IsOnly(_ann, trait);
        Lent(times - 1);
        Assert.DoesNotContain(epithet, _game.EndsWith(_ann));
        Lent(1);
        Assert.Contains(epithet, _game.EndsWith(_ann));

        void Lent(int loans) => _game.Do(change =>
        {
            for (int loan = 0; loan < loans; loan++) change.Tell(new Trade.SideQuestDone(new(default, Trade.Board.GoodsAndLoans, new Trade.AsksLoan(Cooking, 1, Share.All), 1, 1, 0) { Who = _ann }, Amount.Zero));
        });
    }

    [Theory]
    [InlineData("count-to-ten", "wrathful")]
    [InlineData("already-friends", "gregarious")]
    public void ConvertedInNoTime(string epithet, string trait)
    {
        Id<Unit> gifted = _game.JoinsWith(Standing.Captive, ("lore", 5)), plain = _game.JoinsWith(Standing.Captive, ("lore", 3));
        _game.HasOnly(plain, ("lore", 3, 1));
        _game.Converts(_ann, gifted, 10);
        _game.IsOnly(_ann, trait);
        _game.Converts(_ann, gifted, 11);
        _game.Converts(_ann, plain, 10);
        Assert.DoesNotContain(epithet, _game.EndsWith(_ann));
        _game.Converts(_ann, gifted, 10);
        Assert.Contains(epithet, _game.EndsWith(_ann));
    }

    [Fact]
    public void AfterTwentyYears()
    {
        _game.Becomes(_ann, who => who with { WeeksAway = -319 });
        Assert.DoesNotContain("twenty-years", _game.EndsWith(_ann));
        Assert.Contains("twenty-years", _game.EndsWith(_ann));
    }
}
