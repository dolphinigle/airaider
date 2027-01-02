using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.TestCompany;
using Misfits.Testing;
using Xunit;
using static Misfits.Quests.Tests.Questing;

namespace Misfits.Quests.Tests;

/// <summary>What lies on the quests: Quests.md rule 7.</summary>
public sealed class LyingTests
{
    private static readonly Key<QuestCondition> BloodMoon = new("blood-moon"), Fog = new("dread-fog"), Danger = new("land-in-danger"), Bounty = new("bounty-on-an-enemy"), Region = new("faction-s-region");
    private static readonly Key<EnemyKind> Vampires = new("vampires");

    [Fact]
    public void ABloodMoonLiesOnAll()
    {
        TestGame game = Company.New(), plain = game.Copy();
        game.Do(change => change.Lay(new(BloodMoon, change.Now.Week())));
        Seq<Quest> board = game.DealBoard(), usual = plain.DealBoard();
        Assert.All(board, quest => Assert.Equal((new Key<Weather>("clear"), 22, BloodMoon), (quest.Weather, quest.Hour, Assert.Single(quest.Conditions).What)));
        Assert.All(board.Zip(usual), both => Assert.InRange(both.First.Budget.Hundredths / (double)both.Second.Budget.Hundredths, 1.35, 1.45));
        // It was only for this week.
        Assert.All(game.NextBoard(), quest => Assert.Empty(quest.Conditions));
        Assert.Empty(game.Now.LyingOnQuests());
    }

    [Fact]
    public void ACardKeepsWhatItWasDealtUnder()
    {
        TestGame game = AllOpen();
        game.Do(change => change.Lay(new(BloodMoon, change.Now.Week() + 1)));
        Quest nightmare = game.NextBoard().Single(quest => quest.Difficulty == Nightmare);
        game.Do(change => change.Lay(new(Fog, change.Now.Week() + 5)));
        game.NextBoard();
        Assert.Equal([BloodMoon], game.Now.Quest(nightmare.Id)!.Conditions.Select(one => one.What));
        Assert.Equal([Fog], game.Now.Board()[0].Conditions.Select(one => one.What));
    }

    /// <summary>The week turns, raiders come, and only then the board is dealt.</summary>
    [Fact]
    public void WhoComesBeforeTheBoardIsDealtIsNotUnderWhatIsOver()
    {
        TestGame game = AllOpen();
        game.Do(change => change.Lay(new(BloodMoon, change.Now.Week())));
        game.NextWeek();
        Assert.Empty(game.Comes(Hard, origin: Origin.AtHome).Conditions);
    }

    /// <summary>A bounty on vampires makes nobody go to them before it is time (D-1103 point 4780).</summary>
    [Fact]
    public void WhatIsNotOpenYetGetsNoSureCard()
    {
        TestGame game = Company.New();
        Assert.False(game.Now.IsOpen(Vampires));
        for (int week = 0; week < 30; week++)
        {
            game.Do(change => change.Lay(new(Bounty, change.Now.Week()) { Enemy = Vampires }));
            Assert.DoesNotContain(game.DealBoard(), quest => game.Now.EnemyOf(quest) == Vampires);
            game.NextWeek();
        }
    }

    [Fact]
    public void SomeCardAlwaysLiesThere()
    {
        TestGame game = Company.With(new WorldOf(14));
        Land[] lands = [.. game.Now.Defs<Land>().Where(land => game.Now.Defs<Place>().Any(place => place.Land == land.Key))];
        for (int week = 0; week < 60; week++)
        {
            Key<Land> land = lands[week % lands.Length].Key;
            game.NextWeek();
            game.Do(change =>
            {
                change.Lay(new(Danger, change.Now.Week()) { Land = land });
                change.Lay(new(Bounty, change.Now.Week()) { Enemy = Vampires });
                change.Lay(new(Region, change.Now.Week()) { Country = new("elven-woods"), Favour = Amount.Of(21) });
            });
            Seq<Quest> board = game.DealBoard();
            Quest there = board.First(quest => game.Now.Def(quest.Place).Land == land);
            Assert.Contains(there.Conditions, one => one.What == Danger);
            Assert.Contains(board, quest => game.Now.EnemyOf(quest) == Vampires && quest.Conditions.Any(one => one.What == Bounty));
            Assert.Contains(board, quest => quest.Conditions.Contains(new(Region, Amount.Of(21))) && game.Now.Def(quest.Place).Country.Name == "elven-woods");
            Assert.Equal(3, board.Select(quest => quest.Place).Distinct().Count());
        }
    }

    [Fact]
    public void WhereNoneIsLeftTheYoungestGoesWithout()
    {
        TestGame game = Company.With(new WorldOf(14));
        Key<EnemyKind>[] four = [Vampires, new("bandits"), new("greenskins"), new("zombies")];
        game.Do(change =>
        {
            foreach (Key<EnemyKind> enemy in four) change.Lay(new(Bounty, change.Now.Week()) { Enemy = enemy });
        });
        Assert.Equal(four[..3].Order(), game.DealBoard().Select(quest => game.Now.EnemyOf(quest)).Order());
    }

    [Fact]
    public void AWarsQuestStaysWithItsEnemy()
    {
        TestGame game = Company.With(new WorldOf(14));
        game.Do(change =>
        {
            for (int card = 0; card < 2; card++) change.Wish(card, QuestWish.None with { Against = new("bandits") });
            change.Lay(new(Bounty, change.Now.Week()) { Enemy = Vampires });
        });
        Assert.Equal(["bandits", "bandits", "vampires"], game.DealBoard().Select(quest => game.Now.EnemyOf(quest).Name).Order());
    }

    [Fact]
    public void AFightAtHomeIsInNoLand()
    {
        TestGame game = Company.New();
        game.Do(change =>
        {
            foreach (Country country in change.Now.Defs<Country>()) change.Lay(new(Region, change.Now.Week()) { Country = country.Key });
            change.Lay(new(Bounty, change.Now.Week()) { Enemy = Vampires });
        });
        Assert.Equal([Bounty], game.Comes(Easy, QuestWish.None with { Against = Vampires }, Origin.AtHome).Conditions.Select(one => one.What));
        Assert.Equal(2, game.Comes(Easy, QuestWish.None with { Against = Vampires }).Conditions.Count);
    }

    [Fact]
    public void AnEventLaysItForWeeks()
    {
        TestGame game = Company.New();
        game.Do(change => change.Do([new BeginQuestCondition(Danger, 3) { Land = change.Now.Defs<Land>()[0].Key }], Cast.Nobody, Line.Of("test/event")));
        Assert.Equal(game.Now.Week() + 2, Assert.Single(game.Now.LyingOnQuests()).LastWeek);
        Assert.Throws<InvalidOperationException>(() => game.Do(change => change.Lay(new(Danger, 3))));
    }
}
