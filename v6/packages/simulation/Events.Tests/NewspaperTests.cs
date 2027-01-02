using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Retirement;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Events.Tests;

/// <summary>Which news a week has.</summary>
public sealed class NewspaperTests
{
    private static readonly Key<Epithet> WholeArmy = new("the-whole-army");
    private static readonly Key<BuildingKind> Inn = new("inn");
    private readonly TestGame _game = Company.New().HasReadAll();

    [Fact]
    public void WhatNeverWaitsIsToldTogetherAndNothingElse()
    {
        _game.Joins(Standing.Merc);
        _game.Do(change => change.Build(Inn));
        _game.Do(change => change.Tell(new FortFell(new("beasts"), Amount.Of(10))));
        _game.Do(change => change.Tell(new FortFell(new("slavers"), Amount.Of(10))));
        Assert.Equal([typeof(FortFell), typeof(FortFell)], _game.NextPaper().Select(story => story.Of!.GetType()));
        Assert.Equal([typeof(BuildingBuilt)], _game.NextPaper().Select(story => story.Of!.GetType()));
        Assert.Empty(_game.NextPaper());
    }

    /// <summary>By the week in which it came up, and within one by what it is.</summary>
    [Fact]
    public void TheQueueHasItsOrder()
    {
        TestGame game = Company.New(Inn, Newsreader.Embassy).HasReadAll();
        Id<Unit> ann = game.Joins(Standing.Merc);
        game.Do(change => change.Tell(new EpithetEarned(ann, WholeArmy, IsFirst: true)));
        game.Do(change => change.Tell(new BuildingBuilt(Newsreader.Embassy, default)));
        game.Do(change => change.Tell(new BuildingBuilt(Inn, default)));
        game.NextWeek();
        game.Do(change => change.Tell(new BuildingBuilt(Company.Prison, default)));
        Assert.Equal([Rank.BuildingOpens, Rank.EmbassyOpens, Rank.Epithet, Rank.BuildingOpens], game.Now.Queue().Select(row => row.News.Rank));
    }

    [Fact]
    public void WhatIsNoLongerSoIsPassedOver()
    {
        Id<Unit> ann = _game.Joins(Standing.Merc), bob = _game.Joins(Standing.Merc);
        _game.Do(change => change.Tell(new EpithetEarned(ann, WholeArmy, IsFirst: true)));
        _game.Do(change => change.Tell(new EpithetEarned(bob, WholeArmy, IsFirst: true)));
        _game.Do(change => change.Leave(ann, Departure.Dismissed));
        Assert.Equal(bob, Assert.Single(_game.NextPaper()).A);
        Assert.Empty(_game.Now.Queue());
    }

    [Fact]
    public void AnEpithetEarnedAgainIsNoEvent()
    {
        Id<Unit> ann = _game.Joins(Standing.Merc);
        _game.Do(change => change.Tell(new EpithetEarned(ann, WholeArmy, IsFirst: false)));
        Assert.Empty(_game.Now.Queue());
    }

    /// <summary>The tier's reward comes with its event, and not before.</summary>
    [Fact]
    public void WhatWasHeldBackComesWithItsStory()
    {
        _game.Do(change => change.SettleAt(change.Now.Defs<Quests.Place>().First(place => change.Now.CantSettle(place.Key) is null).Key));
        Tier second = _game.Now.Tiers()[2];
        _game.Hold(("prestige", 0));
        _game.RewardWaits(second);
        _game.Do(change => change.Tell(new TierReached(second.Key)));
        Assert.Equal([second.Key], _game.Now.TiersWaiting());
        NewsStory story = Assert.Single(_game.NextPaper());
        Assert.Equal((new TierReached(second.Key), true), (story.Of, _game.Now.TiersWaiting().Count == 0));
        // The paper says so, and names every gift (D-1103 point 4601).
        Assert.Equal("events/tier-reached", story.Did[0].Says.Key);
        Assert.Equal(_game.Now.GivesOf(_game.Now.Def(second.From!.Value)).Distinct().Count(), story.Did.Skip(1).Count(deed => deed.What is BringsFind or BringsItem or MovesGold or MovesGood));
    }

    [Fact]
    public void NothingComesAtRandomBeforeTheFourthTierNorInANewYearsFirstWeek()
    {
        for (int week = 0; week < 20; week++) Assert.Empty(_game.NextPaper());
        _game.IsKnown(prestige: 60);
        int had = 0;
        for (int week = 0; week < 160; week++)
        {
            Seq<NewsStory> stories = _game.NextPaper();
            if (_game.Now.WeekOfYear(_game.Now.Week()) == 1) Assert.Empty(stories);
            else had += stories.Count;
        }
        Assert.InRange(had, 100, 150);
    }

    /// <summary>Where somebody has gone, or is back, that is the week's news.</summary>
    [Fact]
    public void WhoRetiresHasTheWeekForThemselves()
    {
        _game.Joins(Standing.Merc);
        Id<Unit> ann = _game.Joins(Standing.Merc);
        _game.Do(change => change.Build(Inn));
        _game.Do(change => change.SetLeaving(ann, Departure.Retired));
        _game.Do(UnitsModule.LeaversGo);
        Assert.Empty(_game.NextPaper());
        Assert.NotNull(_game.Now.NewsOfRetirement(_game.Now.Week()).Leaver);
        Assert.Single(_game.NextPaper());
    }

    /// <summary>Events.md rules 3 to 5: a thousand years.</summary>
    [Fact]
    public void TheSharesOfAThousandYears()
    {
        TestGame game = Company.New(Company.Farm, Company.Kitchen, Company.Smithy, Inn, new("infirmary"), new("library")).HasReadAll();
        for (int number = 0; number < 6; number++) game.Joins(number < 4 ? Standing.Merc : Standing.Thrall);
        game.IsKnown(prestige: 60);
        const int Years = 1_000;
        int thrown = 0;
        Dictionary<double, int> byStar = [];
        int good = 0, quiet = 0;
        Dictionary<Key<Event>, int> last = [];
        bool lasts = false;
        for (int week = 0; week < Years * game.Now.WeeksInYear(); week++)
        {
            game.Do(CalendarModule.WeekTurns);
            Seq<Fact> told = game.Do(EventsModule.NewsComes);
            int now = game.Now.Week();
            NewsStory? story = game.Now.StoriesOf(now).SingleOrDefault();
            if (lasts || game.Now.WeekOfYear(now) == 1)
            {
                Assert.Null(story);
                lasts = false;
                continue;
            }
            thrown++;
            if (story is null)
            {
                quiet++;
                continue;
            }
            Event row = game.Now.Def(story.Event);
            if (last.TryGetValue(row.Key, out int before)) Assert.True(now - before >= (row.Star <= Star.Of(2) ? 20 : 50), $"{row.Key} came after {now - before} weeks");
            last[row.Key] = now;
            byStar[row.Star.Halves / 2.0] = byStar.GetValueOrDefault(row.Star.Halves / 2.0) + 1;
            if (row.Side == Side.Good) good++;
            lasts = story.Did.Any(done => done.Weeks > 1);
            // Everybody stays as they were, or the company would change under the count.
            if (week % 50 == 49) game.HealAll(game.Now.Mercs()[0]);
        }
        double all = thrown;
        Assert.InRange(byStar[1] / all, 0.47, 0.53);
        Assert.InRange(byStar[2] / all, 0.23, 0.27);
        Assert.InRange(byStar[3] / all, 0.11, 0.135);
        Assert.InRange(byStar[4] / all, 0.05, 0.07);
        Assert.InRange(byStar[5] / all, 0.022, 0.038);
        Assert.InRange(quiet / all, 0.03, 0.05);
        Assert.InRange(good / (all - quiet), 0.57, 0.63);
    }

    [Fact]
    public void WhatLastsSomeWeeksGoesOnUntilItIsOver()
    {
        TestGame game = Company.New().HasReadAll();
        game.Joins(Standing.Merc);
        NewsStory story = game.Tells(game.That(stars: 3, does => does is [MovesWork { Of: Affects.Mercs }]));
        int weeks = Assert.Single(story.Did).Weeks!.Value, now = game.Now.Week();
        Assert.Equal(Enumerable.Range(0, weeks).Select(after => weeks - after), Enumerable.Range(0, weeks).Select(after => Assert.Single(game.Now.StillOn(now + after)).Weeks));
        Assert.Empty(game.Now.StillOn(now + weeks));
        Assert.Empty(game.Now.StillOn(now - 1));
    }
}
