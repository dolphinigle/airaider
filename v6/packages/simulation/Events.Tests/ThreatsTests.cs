using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Events.Tests;

public sealed class ThreatsTests
{
    private static readonly Key<Faction> Orcs = new("orc-horde");
    private readonly TestGame _game = Company.New().HasReadAll();

    [Fact]
    public void TheFirstRaidComesInTheWeekInWhichWeAreWorthOne()
    {
        _game.IsKnown(prestige: 83);
        for (int week = 0; week < 40; week++) Assert.DoesNotContain(_game.NextPaper(), story => story.Of is RaidCame);
        _game.IsKnown(prestige: 84);
        NewsStory story = Assert.Single(_game.NextPaper());
        RaidCame came = Assert.IsType<RaidCame>(story.Of);
        Quest card = _game.Now.Quest(came.Card)!;
        Assert.Equal((Origin.AtHome, _game.Now.Week() + 3, came.By), (card.Origin, card.LastWeek, _game.Now.EnemyOf(card)));
        Assert.Equal(new Raiders(came.By), _game.Now.ThreatOf(card.Id));
        Assert.Contains(came.By, _game.Now.The<EventNumbers>().Raids.By);
        Assert.Equal(new(new MovesGold(Way.Down), Line.Of("events/would-take", ("amount", Raids.Takes(_game.Now, card)))), story.Did[0]);
    }

    [Fact]
    public void AnEnemyIsReasonEnough()
    {
        TestGame game = Company.With(Newsreader.Embassy, 1).HasReadAll();
        game.IsKnown(prestige: 0);
        game.NextPaper();
        Assert.Null(Raid(game));
        game.Hold((Favour.HoldingOf(Orcs).Name, -1));
        game.NextPaper();
        Assert.NotNull(Raid(game));
    }

    [Fact]
    public void TheNextComesAfter21To27Weeks()
    {
        _game.IsKnown(prestige: 200);
        List<int> weeks = [];
        while (weeks.Count < 40)
            if (_game.NextPaper().Any(story => story.Of is RaidCame)) weeks.Add(_game.Now.Week());
        int[] gaps = [.. weeks.Zip(weeks.Skip(1), (one, next) => next - one)];
        Assert.Equal((21, 27), (gaps.Min(), gaps.Max()));
        Assert.InRange(gaps.Average(), 23, 25);
    }

    [Fact]
    public void OneMayBeFoughtForFourWeeksAndThenTheyTakeWhatTheyCameFor()
    {
        _game.IsKnown(prestige: 84);
        _game.NextPaper();
        Quest card = Raid(_game)!;
        int came = _game.Now.Week();
        _game.IsKnown(prestige: 0);
        for (int week = 1; week < 4; week++)
        {
            _game.NextWeek();
            Seq<Fact> told = _game.Do(EventsModule.ThreatsCome);
            Assert.Equal(week == 3 ? [new RaidWarned(_game.Now.EnemyOf(card))] : [], told);
            Assert.NotNull(_game.Now.Quest(card.Id));
        }
        NewsStory fell = Assert.Single(_game.NextPaper());
        Assert.Equal(came + 4, _game.Now.Week());
        Assert.Equal(new FortFell(_game.Now.EnemyOf(card), Rounding.ToWhole(card.Budget * Share.Percent(140))), fell.Of);
        Assert.Null(_game.Now.ThreatOf(card.Id));
    }

    /// <summary>Events.md rule 17.</summary>
    [Theory]
    [InlineData(500, 80, -10)]
    [InlineData(210, 0, -25)]
    [InlineData(0, 0, -40)]
    public void WhatCantBePaidIsPaidInMorale(int held, int left, int morale)
    {
        Id<Unit> merc = _game.JoinsPlain(Standing.Merc, "melee", 20), thrall = _game.Joins(Standing.Thrall), other = _game.JoinsPlain(Standing.Merc, "melee", 20);
        _game.Hold(("gold", held));
        NewsStory story = _game.Tells("e0055", of: new FortFell(new("slavers"), Amount.Of(420)));
        Assert.Equal(Amount.Of(left), _game.Held("gold"));
        MoodNow feels = Assert.Single(_game.Now.MoodsNow(merc), mood => mood.Kind.Name == "raided");
        _game.Do(change => change.GiveMood(other, feels.Kind, Amount.Of(morale)));
        Assert.Equal((_game.Now.MoodsNow(other).Single(mood => mood.Kind == feels.Kind), true), (feels, feels.Points < Amount.Of(-1)));
        Assert.DoesNotContain(_game.Now.MoodsNow(thrall), mood => mood.Kind.Name == "raided");
        Assert.Equal(2, story.Did.Count);
    }

    /// <summary>The boars ate the food: half of what they want in meat, half in bread, and what is missing of it in gold.</summary>
    [Fact]
    public void RaidersTakeFirstWhatTheirStorySays()
    {
        _game.Hold(("gold", 1_000), ("meat", 1_000), ("bread", 1));
        Amount meat = _game.Now.WorthInGold(new("meat")), bread = _game.Now.WorthInGold(new("bread"));
        _game.Tells("e3445", of: new FortFell(new("beasts"), Amount.Of(400)));
        Amount eaten = Amount.Of(1_000) - _game.Held("meat");
        Assert.Equal(Rounding.ToWhole(Amount.Of(200) / meat), eaten);
        Assert.Equal(Amount.Zero, _game.Held("bread"));
        double paid = 1_000 - Number(_game.Held("gold")) + Number(eaten) * Number(meat) + Number(bread);
        Assert.InRange(paid, 398.5, 401.5);
    }

    [Theory]
    [InlineData(Ending.Won, false)]
    [InlineData(Ending.Lost, true)]
    public void ThereIsOneTry(Ending how, bool theyCome)
    {
        _game.IsKnown(prestige: 84);
        _game.NextPaper();
        Assert.Equal(theyCome, _game.Ends(Raid(_game)!.Id, how).OfType<FortFell>().Any());
        Assert.Equal(theyCome, _game.NextPaper().Any(story => story.Of is FortFell));
    }

    [Fact]
    public void WhoWeOweCollectsAboutEvery24Weeks()
    {
        TestGame game = Company.With(Newsreader.Embassy, 1).HasReadAll();
        game.IsKnown(prestige: 0);
        int cards = 0;
        const int Weeks = 2_400;
        for (int week = 0; week < Weeks; week++)
        {
            game.Hold((Favour.HoldingOf(Orcs).Name, week < 50 ? -9 : -10));
            if (week == 50) Assert.Equal(0, cards);
            if (week == 50) game.Do(change => change.GiveFirst(Orcs, new(FirstKind.MayRaid)));
            game.NextWeek();
            CollectorsCame[] came = [.. game.Do(EventsModule.ThreatsCome).OfType<CollectorsCame>()];
            cards += came.Length;
            foreach (CollectorsCame one in came)
            {
                Quest card = game.Now.Quest(one.Card)!;
                Assert.Equal((Origin.AtHome, game.Now.Week() + 3, Orcs, game.Now.Def(Orcs).AsEnemies), (card.Origin, card.LastWeek, one.Of, game.Now.EnemyOf(card)));
            }
        }
        Assert.InRange((double)(Weeks - 50) / cards, 20, 28);
    }

    /// <summary>Whoever collects, and whoever most of our mercs are: it stands on the front page.</summary>
    [Fact]
    public void EveryCollectorIsInTheNews()
    {
        TestGame game = Company.With(Newsreader.Embassy, 1).HasReadAll();
        foreach (Faction faction in game.Now.Defs<Faction>())
            Assert.Contains(game.Now.Defs<Event>(), row => row.Comes == Comes.Must && row.When.Count == 0 && row.After.OfType<Told>().Any(told => told.Fact == nameof(CollectorsCame) && told.Fields.Any(field => faction.Key.Equals(field.Value))));
    }

    [Fact]
    public void SomebodyRunsAndIsCaughtAgain()
    {
        (Id<Unit> thrall, UnitRanAway ran) = SomebodyRan();
        Assert.Equal((DutyKind.Escaped, _game.Now.Week() + 2), (_game.Now.WhyAway(thrall), _game.Now.Quest(ran.Card)!.LastWeek));
        _game.SaveAndLoad();
        _game.ComesHome(_game.AQuest(new("easy"), _game.Joins(Standing.Merc)) with { Quest = _game.Now.Quest(ran.Card)! });
        Seq<Fact> told = _game.Ends(ran.Card, Ending.Won);
        Assert.Contains(new UnitCaughtAgain(thrall), told);
        Assert.Equal((null, true), (_game.Now.WhyAway(thrall), _game.Now.IsHere(thrall)));
    }

    [Fact]
    public void WhoIsntCaughtIsGoneForGood()
    {
        (Id<Unit> thrall, UnitRanAway ran) = SomebodyRan();
        _game.NextPaper();
        _game.NextPaper();
        Assert.True(_game.Now.IsHere(thrall));
        _game.NextPaper();
        Assert.Equal((false, Departure.Escaped, null), (_game.Now.IsHere(thrall), _game.Now.Unit(thrall).LeftBy, _game.Now.Quest(ran.Card)));
    }

    [Fact]
    public void AfterAnEscapeNobodyRunsForALongTime()
    {
        List<int> weeks = [];
        _game.IsKnown(prestige: 0);
        for (int week = 0; week < 30; week++) AWeek();
        // Before the fourth tier nobody does.
        Assert.Empty(weeks);
        _game.IsKnown(prestige: FromTheFourthTierOn());
        while (weeks.Count < 60) AWeek();
        int[] gaps = [.. weeks.Zip(weeks.Skip(1), (one, next) => next - one)];
        Assert.InRange(gaps.Min(), 37, 41);
        Assert.InRange(gaps.Average(), 53, 67);

        void AWeek()
        {
            if (_game.Now.Thralls().Count == 0) _game.Joins(Standing.Thrall);
            _game.NextWeek();
            if (_game.Do(EventsModule.ThreatsCome).OfType<UnitRanAway>().Any()) weeks.Add(_game.Now.Week());
        }
    }

    private (Id<Unit> Thrall, UnitRanAway Ran) SomebodyRan()
    {
        Id<Unit> thrall = _game.Joins(Standing.Thrall);
        _game.IsKnown(prestige: 60);
        while (true)
            foreach (NewsStory story in _game.NextPaper())
                if (story.Of is UnitRanAway ran)
                {
                    Assert.Equal((thrall, thrall), (ran.Unit, story.A));
                    return (thrall, ran);
                }
    }

    private int FromTheFourthTierOn() => (int)Math.Ceiling(Number(_game.Now.Def(_game.Now.Def(Newsreader.Fourth).From!.Value).At));

    private static Quest? Raid(TestGame game) => game.Now.Board().SingleOrDefault(quest => game.Now.ThreatOf(quest.Id) is Raiders);

    private static double Number(Amount amount) => amount.Hundredths / 100.0;
}
