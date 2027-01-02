using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Quests.Tests.Questing;

namespace Misfits.Quests.Tests;

/// <summary>Which cards a board has, how long they stand and where they lead: Quests.md rules 1 to 7, 36, 37.</summary>
public sealed class BoardTests
{
    [Fact]
    public void ThreeEasyOnesAtFirst()
    {
        TestGame game = Company.New();
        Assert.Equal([Easy, Easy, Easy], game.DealBoard().Select(quest => quest.Difficulty));
        Assert.All(game.Now.Board(), quest => Assert.Equal((1, 1, game.Now.Week()), (quest.Size, quest.Level, quest.LastWeek)));
        Seq<Quest> old = game.Now.Board();
        Assert.Empty(game.NextBoard().Select(quest => quest.Id).Intersect(old.Select(quest => quest.Id)));
    }

    [Fact]
    public void TheMixTheWarRoomOffers()
    {
        TestGame game = Company.With(Questing.WarRoom, 2, RegionMap);
        // The hardest that is open, until the player chooses.
        Assert.Equal([Easy, Easy, Medium, Medium], game.NextBoard().Select(quest => quest.Difficulty));
        game.Must(new SetMix(new("light-medium")));
        Assert.Equal([Easy, Easy, Easy, Medium], game.NextBoard().Select(quest => quest.Difficulty));
        Assert.Equal("quests/mix-not-open", game.Refused(new SetMix(new("hard"))));
    }

    [Fact]
    public void ANightmareStandsFourWeeksAndNeverTwo()
    {
        TestGame game = AllOpen();
        Quest nightmare = game.NextBoard().Single(quest => quest.Difficulty == Nightmare);
        Assert.Equal((5, 20), (game.Now.Board().Count, nightmare.Level));
        for (int week = 2; week <= 4; week++) Assert.Equal(nightmare, game.NextBoard().Single(quest => quest.Difficulty == Nightmare));
        Assert.NotEqual(nightmare.Id, game.NextBoard().Single(quest => quest.Difficulty == Nightmare).Id);
        // It stays though no more are wanted.
        game.Must(new SetMix(new("easy")));
        Assert.Equal([Easy, Easy, Easy, Easy, Nightmare], game.NextBoard().Select(quest => quest.Difficulty));
    }

    [Fact]
    public void TheWorldsLevelIsTheQuests()
    {
        TestGame game = Company.With(new WorldOf(9));
        Assert.All(game.DealBoard(), quest => Assert.Equal(9, quest.Level));
        Assert.Equal((9, 20), (game.Comes(Hard).Level, game.Comes(Nightmare).Level));
    }

    [Fact]
    public void EasyQuestsAreForTwoOnceFiveWereAtWork()
    {
        TestGame game = Company.New(Company.Farm, Company.Kitchen, new("pasture"), new("tailor"));
        Seat[] seats = [Company.Farmer, Company.Cook, new(new("pasture"), "herder"), new(new("tailor"), "tailor"), Company.Laborer];
        Id<Unit>[] five = [.. seats.Select(seat => game.JoinsPlain(Standing.Merc, game.Now.Def(seat.Building).Jobs[0].Skill!.Value.Name, 2))];
        foreach ((Id<Unit> unit, Seat seat) in five.Zip(seats).Take(4)) game.Must(new GiveJob(unit, seat));
        Assert.Equal(1, game.NextBoard()[0].Size);
        game.Must(new GiveJob(five[4], seats[4]));
        Assert.Equal(2, game.NextBoard()[0].Size);
        foreach (Id<Unit> unit in five) game.Must(new TakeOffJob(unit));
        Assert.Equal(2, game.NextBoard()[0].Size);
    }

    [Fact]
    public void NoPlaceTwiceAndThePeoplesSeldom()
    {
        TestGame game = Company.With(new WorldOf(14));
        List<Quest> all = [];
        for (int week = 0; week < 150; week++)
        {
            Seq<Quest> board = game.NextBoard();
            Assert.Equal(board.Count, board.Select(quest => quest.Place).Distinct().Count());
            all.AddRange(board.Where(quest => quest.LastWeek == game.Now.Week() && quest.Difficulty != Nightmare));
        }
        // 27 kinds of enemies weigh 1 and nine peoples 0.1.
        int peoples = game.Now.Defs<Country>().Count, others = game.Now.Defs<EnemyKind>().Count - peoples;
        double share = all.Count(quest => game.Now.Defs<Country>().Any(country => country.Key.Name == game.Now.EnemyOf(quest).Name)) / (double)all.Count;
        Assert.InRange(share, 0.3 * peoples * 0.1 / (others + peoples * 0.1), 2 * peoples * 0.1 / (others + peoples * 0.1));
        Assert.All(all, quest => Assert.Contains(quest.Weather, game.Now.Def(game.Now.Def(quest.Place).Kind).Weathers));
        Assert.True(all.Select(quest => quest.Hour).Distinct().Count() == 24);
    }

    /// <summary>Dragons aren't for a new company, nor for its first nightmare (D-1103 points 4776, 4780).</summary>
    [Theory]
    [InlineData(1)]
    [InlineData(5)]
    [InlineData(12)]
    public void PlacesOpenWithTheWorldsLevel(int level)
    {
        TestGame game = Company.With(new WorldOf(level));
        HashSet<int> seen = [];
        for (int week = 0; week < 150; week++) seen.UnionWith(game.NextBoard().Select(quest => game.Now.Def(quest.Place).From));
        seen.UnionWith(game.ManyCome(30, Nightmare).Select(quest => game.Now.Def(quest.Place).From));
        Assert.Equal(game.Now.Defs<Place>().Select(place => place.From).Where(from => from <= level).Distinct().Order(), seen.Order());
    }

    /// <summary>A nation's collectors come at any level, and then to where it is soonest.</summary>
    [Fact]
    public void WhoIsWishedForComesBeforeItIsTime()
    {
        TestGame game = Company.New();
        Key<EnemyKind> dragons = new("dragons");
        Place[] theirs = [.. game.Now.Defs<Place>().Where(place => place.Enemy == dragons)];
        Assert.All(game.ManyCome(20, Easy, QuestWish.None with { Against = dragons }), quest => Assert.Contains(theirs, place => place.Key == quest.Place && place.From == theirs.Min(one => one.From)));
    }

    [Fact]
    public void AWishIsFulfilled()
    {
        TestGame game = Company.New();
        Key<EnemyKind> vampires = new("vampires"), bandits = new("bandits");
        Key<Country> elves = new("elven-woods");
        game.Do(change =>
        {
            change.Wish(0, QuestWish.None with { Against = vampires, Client = elves, Pays = Share.Percent(120) });
            change.Wish(2, QuestWish.None with { NeverAgainst = bandits });
        });
        BoardDealt dealt = game.Do(QuestsModule.DealBoard).OfType<BoardDealt>().Single();
        Assert.Equal([0, null, 2], dealt.Cards.Select(card => card.Wish));
        Quest quest = game.Now.Quest(dealt.Cards[0].Quest)!;
        Assert.Equal((vampires, elves, quest.Budget), (game.Now.EnemyOf(quest), quest.Client, dealt.Cards[0].Budget));
        // The next board owes nobody anything.
        game.NextWeek();
        Assert.All(game.Do(QuestsModule.DealBoard).OfType<BoardDealt>().Single().Cards, card => Assert.Null(card.Wish));
    }

    [Fact]
    public void ACardFromOutsideStandsBesideTheOthers()
    {
        TestGame game = AllOpen();
        game.NextBoard();
        Id<Quest> raid = default;
        game.Do(change => raid = change.AddCard(new(Origin.AtHome, 4) { AtMost = Medium, Wish = QuestWish.None with { Against = new("bandits") }, Says = Line.Of("test/raid") }));
        Quest quest = game.Now.Quest(raid)!;
        Assert.Equal((Medium, game.Now.Week() + 3), (quest.Difficulty, quest.LastWeek));
        Assert.Equal(6, game.Now.Board().Count);
        Assert.Equal(Line.Of("test/raid"), game.Now.NameOf(raid));
        // In our own rooms, each once as long as there are enough: here there are five.
        Assert.All(quest.Rooms, room => Assert.NotNull(room.Where.OfFort));
        Assert.Equal(Math.Min(game.Now.Buildings().Count, quest.Rooms.Count - 1), quest.Rooms.Select(room => room.Where.OfFort).Distinct().Count());
        game.NextBoard();
        Assert.Equal(quest, game.Now.Quest(raid));
        // The hardest that is offered, but never a nightmare.
        Assert.Equal(Hard, game.ManyCome(1, Hard)[0].Difficulty);
        Id<Quest> extra = default;
        game.Do(change => extra = change.AddCard(new(Origin.Outside, 1)));
        Assert.Equal(Hard, game.Now.Quest(extra)!.Difficulty);
    }

    [Fact]
    public void ItsRewardCanBeGiven()
    {
        TestGame game = Company.New();
        Loot chest = new CoveredLoot(new(FindKind.Chest, Star.Of(3)) { Worth = Amount.Of(5) }, new("rare"));
        Id<Quest> extra = default;
        game.Do(change => extra = change.AddCard(new(Origin.Outside, 1) { Loot = [chest] }));
        Assert.Equal(chest, game.Now.Quest(extra)!.Rooms.OfType<PrizeRoom>().Single().Prize);
    }

    /// <summary>A sure prize is there besides all that is thrown.</summary>
    [Fact]
    public void ARewardCanComeOnTop()
    {
        TestGame game = Company.New(), plain = game.Copy();
        Loot chest = new CoveredLoot(new(FindKind.Chest, Star.Of(3)) { Worth = Amount.Of(5) }, new("rare"));
        game.Do(change => change.AddCard(new(Origin.Outside, 1) { Besides = [chest] }));
        plain.Do(change => change.AddCard(new(Origin.Outside, 1)));
        Assert.Equal(Won(plain).Count + 1, Won(game).Count);
        Assert.Contains(chest, Won(game));

        static List<Loot> Won(TestGame of) => [.. of.Now.Board()[^1].Rooms.SelectMany(room => room switch { TreasureRoom treasure => treasure.Loot, PrizeRoom prize => [prize.Prize], _ => Seq<Loot>.Empty })];
    }

    /// <summary>It can be gone to until its last week is over, and whoever waited for it hears of it in that week.</summary>
    [Fact]
    public void WhatNobodyWentOnGoesWhenItsLastWeekIsOver()
    {
        TestGame game = Company.New();
        Id<Quest> raid = default;
        game.Do(change => raid = change.AddCard(new(Origin.AtHome, 2)));
        Assert.Empty(game.Do(QuestsModule.OldCardsGo).OfType<QuestGone>());
        game.NextWeek();
        Quest quest = game.Now.Quest(raid)!;
        Assert.Equal(new QuestGone(quest, Ending.LeftUndone), Assert.Single(game.Do(QuestsModule.OldCardsGo).OfType<QuestGone>()));
        Assert.Null(game.Now.Quest(raid));
    }

    [Fact]
    public void AnEventBringsARaid()
    {
        TestGame game = Company.New();
        game.Do(change => change.Do([new AddCard(2) { IsAtHome = true, Against = new("bandits"), AtMost = Medium }], Cast.Nobody, Line.Of("test/raid")));
        Quest raid = Assert.Single(game.Now.Board());
        Assert.Equal((Origin.AtHome, Easy, game.Now.Week() + 1, new Key<EnemyKind>("bandits"), Line.Of("test/raid")), (raid.Origin, raid.Difficulty, raid.LastWeek, game.Now.EnemyOf(raid), raid.Says));
    }

    [Fact]
    public void EachCardHasDiceOfItsOwn()
    {
        TestGame one = Company.With(new WorldOf(14)), other = one.Copy();
        other.Do(change => change.Wish(0, QuestWish.None with { Against = new("vampires") }));
        Seq<Quest> first = one.DealBoard(), second = other.DealBoard();
        Assert.Equal(first.Skip(1).Select(quest => quest with { Place = default }), second.Skip(1).Select(quest => quest with { Place = default }));
    }

    [Fact]
    public void WhatStandsIsSaved()
    {
        TestGame game = AllOpen();
        game.NextBoard();
        game.Do(change => change.Lay(new(new("blood-moon"), 9)));
        game.Must(new PickQuest(game.Now.Board()[0].Id));
        Seq<Quest> board = game.Now.Board();
        game.SaveAndLoad();
        Assert.Equal(board, game.Now.Board());
        Assert.Equal((board[0].Id, 1), (game.Now.PlanNow().Quest, game.Now.LyingOnQuests().Count));
    }
}
