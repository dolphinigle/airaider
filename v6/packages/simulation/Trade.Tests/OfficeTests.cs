using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Trade.Tests.Dealings;

namespace Misfits.Trade.Tests;

/// <summary>The side quests that come, and what they pay: Trade.md rules 7 to 17, 21, 22.</summary>
public sealed class OfficeTests
{
    private static readonly Key<UpgradeKind> SecondBoard = new("contracts-office/second-notice-board"), SecondBuyer = new("contracts-office/captive-buyers-board");
    private static readonly Key<Faction> Elves = new("elven-woods"), Orcs = new("orc-horde");

    /// <summary>Many of what comes, all dealt in the same week.</summary>
    private static List<SideQuest> Many(TestGame game, int weeks)
    {
        List<SideQuest> all = [];
        for (int week = 0; week < weeks; week++)
        {
            game.Empty();
            game.Do(TradeModule.SideQuestsCome);
            all.AddRange(game.Now.SideQuests());
        }
        game.Empty();
        return all;
    }

    [Fact]
    public void EachBoardHasItsPlaces()
    {
        Assert.Equal((1, 0), Places(Open()));
        Assert.Equal((2, 0), Places(Open(2, 1, SecondBoard, SecondBuyer)));
        TestGame both = Open(2, 1, SecondBoard, SecondBuyer);
        both.Do(change => change.Build(Hall));
        Assert.Equal((2, 2), Places(both));
        Assert.Equal((0, 0), Places(Company.New(Hall)));

        static (int, int) Places(TestGame game) => (game.Now.PlacesOn(Board.GoodsAndLoans), game.Now.PlacesOn(Board.Captives));
    }

    [Fact]
    public void TheFirstOnesComeAsTheOfficeIsBuilt()
    {
        TestGame game = Company.New();
        Assert.Single(game.Do(change => change.Build(TheOffice)).OfType<SideQuestCame>());
        Assert.IsType<AsksGoods>(game.Now.SideQuests().Single().Asks);
    }

    [Theory]
    [InlineData(1, 1, 3)]       // 0.3 a week's work
    [InlineData(1, 9, 38)]      // 4.4 x 1 / 1.16 = 3.793
    [InlineData(3, 9, 46)]      // 4.4 x 1.2 / 1.16 = 4.552
    [InlineData(1, 99, 390)]    // as at the last level: 50.7 / 1.3
    public void TheBonusGrowsWithTheWorldAndTheOffice(int tier, int level, int gold) => Assert.Equal(Amount.Of(gold), Open(tier, level).Now.BonusNow());

    [Fact]
    public void OneIsForGoodsAndOneForALoan()
    {
        TestGame game = Open(2, 1, SecondBoard);
        for (int week = 0; week < 20; week++)
        {
            game.NextWeekAtTheOffice();
            Assert.Equal(2, game.Now.SideQuests().Count);
            Assert.Single(game.Now.SideQuests(), quest => quest.Asks is AsksGoods);
            Assert.Single(game.Now.SideQuests(), quest => quest.Asks is AsksLoan);
        }
    }

    [Fact]
    public void WithOnePlaceBothComeAsOften() => Assert.InRange(Many(Open(2), 400).Count(quest => quest.Asks is AsksLoan), 165, 235);

    [Fact]
    public void GoodsPaySoMuchMoreThanTheyAreWorth()
    {
        TestGame game = Open(2, 9);
        game.Hold([.. game.Now.Defs<Good>().Select(good => (good.Key.Name, 5.0))]);
        HashSet<int> tiers = [];
        foreach (SideQuest quest in Many(game, 60))
        {
            if (quest.Asks is not AsksGoods asks) continue;
            int tier = game.Now.Def(asks.Good).Tier;
            tiers.Add(tier);
            // 4.4 x 1.1 / 1.16 = 4.172 a week's work; a good is worth 0.19 of one.
            double pays = tier == 1 ? 1.25 : 1.5;
            long many = (long)Math.Round(4.1724 / (pays - 1) / 0.19);
            double price = Math.Round(many * 1.9 * pays);
            Assert.Equal(Amount.Of(many), asks.HowMuch);
            Assert.Equal(Amount.Of((long)Math.Round(price * 0.7)), quest.Gold);
            // Things are worth more than they take of what is to be spent. Where it all stayed gold, it is that, a tenth more or less.
            if (quest.Loot is [HoldingLoot { What: var what, HowMuch: var inGold }] && what == Holdings.Gold) Assert.InRange(inGold.Hundredths / 100.0, 0.9 * price * 0.3 - 1, 1.1 * price * 0.3 + 1);
        }
        Assert.Equal([1, 2], tiers.Order());
    }

    [Fact]
    public void PeopleAskForWhatWeKnow()
    {
        TestGame game = Open();
        game.Hold(("stone", 3));
        HashSet<Key<Good>> made = [.. game.Now.Buildings().SelectMany(building => game.Now.Unlocked(building.Kind)).Select(recipe => game.Now.GoodOf(recipe.Makes)?.Key).OfType<Key<Good>>()];
        Assert.All(Many(game, 60), quest => Assert.True(((AsksGoods)quest.Asks).Good is var good && (good == Stone || made.Contains(good)), $"{quest.Asks}"));
    }

    [Fact]
    public void ALoanAsksForWhatOneOfUsCanDoOrNearly()
    {
        TestGame game = Open(2);
        foreach (Id<Unit> other in game.Now.Mercs()) game.Do(change => change.Leave(other, Departure.Dismissed));
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "nature", 9);
        SideQuest[] loans = [.. Many(game, 1_200).Where(quest => quest.Asks is AsksLoan)];
        Assert.All(loans, quest => Assert.Equal(OfNature, ((AsksLoan)quest.Asks).Skill));
        Assert.Equal(Enumerable.Range(1, 10), loans.Select(quest => ((AsksLoan)quest.Asks).Level).Distinct().Order());
        // One in nine is of their own level, and 35% of those ask for one more.
        Assert.InRange(100.0 * loans.Count(quest => game.Refused(new Lend(Put(quest), ann)) == "trade/skill-too-low") / loans.Length, 2, 6);

        Id<SideQuest> Put(SideQuest quest)
        {
            game.Do(change => change.Put(TradeState.SideQuests, quest.Id, quest));
            return quest.Id;
        }
    }

    [Theory]
    [InlineData(9, 58)]      // 5 x 1.16 x 10
    [InlineData(11, 70)]     // 6 x 1.16 x 10: whoever can do more is paid for it
    public void ALoanPaysTheWeekOfWhoeverGoes(int level, int gold)
    {
        TestGame game = Open(2, 9);
        Id<SideQuest> id = game.Ask(new AsksLoan(OfNature, 9, Share.Percent(116)));
        Assert.Equal(Amount.Of(gold + 43), game.Now.GoldFor(game.Now.SideQuest(id)!, game.JoinsPlain(Standing.Merc, "nature", level)));
    }

    [Fact]
    public void CaptivesAreAskedForByStarAndSometimesByMore()
    {
        TestGame game = Open(2, 1, SecondBuyer);
        game.Do(change => change.Build(Hall));
        Id<Unit> ours = game.Caught("cooking", 3, obeys: false);
        AsksCaptive[] asks = [.. Many(game, 600).Select(quest => quest.Asks).OfType<AsksCaptive>()];
        Assert.DoesNotContain(asks, one => one.Skill == new Key<Skill>("intimidation"));
        // The world has things of the first tier: nobody asks for more than 1.5 stars.
        Assert.All(asks, one => Assert.Equal(Company.Stars(1.5), one.Star));
        Assert.InRange(100.0 * asks.Count(one => one.Besides is not null) / asks.Length, 29, 38);
        Assert.All(asks, one => Assert.Equal(one.Besides is null ? Share.Percent(110) : Share.Percent(120), one.Pays));
        // 60% are made after ours, and some of the others fit by chance.
        Assert.InRange(100.0 * asks.Count(one => Promising.Fits(game.Now, one, ours)) / asks.Length, 58, 68);
    }

    [Fact]
    public void EachStandsFiveWeeksOneMoreOrLess()
    {
        int[] weeks = [.. Many(Open(), 90).Select(quest => quest.LastWeek - quest.Week + 1)];
        Assert.Equal([4, 5, 6], weeks.Distinct().Order());
        Assert.All(weeks.CountBy(one => one), one => Assert.InRange(one.Value, 18, 43));
    }

    [Fact]
    public void AFactionPaysTheBonusInWhatItLikesAndInFavour()
    {
        TestGame game = Liked(Open(2, 9));
        Faction elves = game.Now.Def(Elves);
        Key<Skill> theirSkill = elves.Skills[0], another = game.Now.Defs<Skill>().Select(skill => skill.Key).First(skill => !elves.Skills.Contains(skill));
        foreach (Id<Unit> merc in game.Now.Mercs()) game.Do(change => change.Leave(merc, Departure.Dismissed));
        game.JoinsWith(Standing.Merc, (theirSkill.Name, 2), (another.Name, 2));
        SideQuest[] theirs = [.. Many(game, 900).Where(quest => quest.Deal is not null)];
        // 1/9 at most, and the elves alone have enough shares for all of it.
        Assert.InRange(theirs.Length, 70, 132);
        foreach (SideQuest quest in theirs)
        {
            Assert.Equal(Elves, quest.Deal!.Faction);
            // 42 gold: a tenth of it, at 5 gold a point.
            Assert.Equal(new FavourChange(Elves, Company.Much(0.8)), quest.Deal.Pays.Single());
            if (quest.Asks is AsksGoods asks) Assert.Equal(Rounding.ToWhole(game.Now.WorthInGold(asks.Good) * (asks.HowMuch.Hundredths / 100)), quest.Gold);
            else Assert.Equal(Amount.Zero, quest.Gold);
            Assert.NotEmpty(quest.Loot);
        }
        AsksLoan[] loans = [.. theirs.Select(quest => quest.Asks).OfType<AsksLoan>()];
        // Five times as often as each of the other four: every merc has the three common skills.
        Assert.InRange(100.0 * loans.Count(loan => loan.Skill == theirSkill) / loans.Length, 40, 71);
    }

    /// <summary>The Embassy stands, and the elves like us very much.</summary>
    private static TestGame Liked(TestGame game)
    {
        game.Do(change => change.Build(new("embassy")));
        game.Hold((Favour.HoldingOf(Elves).Name, 700));
        return game;
    }

    [Theory]
    [InlineData("trade-war", true, 1)]
    [InlineData("cold-war", true, 1)]
    [InlineData("trade-war", false, 0)]
    [InlineData("cold-war", false, 0)]
    public void AConflictsFirstWorkComesForSure(string conflict, bool hasOffice, int sideQuests)
    {
        TestGame game = hasOffice ? Open(2) : Company.New();
        game.Do(change => change.Build(new("embassy")));
        if (hasOffice) game.Ask(new AsksGoods(Wood, Amount.Of(1)));
        int cards = game.Now.Board().Count, before = game.Now.SideQuests().Count;
        Id<Relation> war = game.Between(Elves, Orcs, new(conflict));
        Assert.Equal(before + sideQuests, game.Now.SideQuests().Count);
        Assert.Equal(cards + 1 - sideQuests, game.Now.Board().Count);
        if (sideQuests == 0) return;
        SideQuest first = game.Now.SideQuests()[^1];
        Assert.Equal((Board.Extra, war), (first.Board, first.Deal!.Of));
        Assert.True(conflict == "trade-war" ? first.Asks is AsksGoods or AsksRelic : first.Asks is AsksLoan or AsksCaptive);
    }

    [Fact]
    public void AWarIsNoBusinessOfTheOffice()
    {
        TestGame game = Open(2);
        game.Do(change => change.Build(new("embassy")));
        game.Between(Elves, Orcs, new("war"));
        Assert.Empty(game.Now.SideQuests());
    }

    [Fact]
    public void AColdWarIsAfterSomebodyWeHave()
    {
        TestGame game = Liked(Open(2));
        game.Do(change => change.Build(Hall));
        Id<Unit> captive = game.Caught("nature", 3, obeys: true);
        game.Between(Elves, Orcs, new("cold-war"));
        SideQuest[] bought = [.. Many(game, 300).Where(quest => quest.Asks is AsksCaptive && quest.Board != Board.Captives)];
        Assert.NotEmpty(bought);
        foreach (SideQuest quest in bought)
        {
            Assert.True(Promising.Fits(game.Now, (AsksCaptive)quest.Asks, captive));
            Assert.Equal(Captives.Pens.PriceOf(game.Now, captive), game.Now.GoldFor(quest, captive));
        }
    }

    /// <summary>Nobody could make them obey: no request asks for what the fort can't do.</summary>
    [Fact]
    public void WithoutTheClassroomNobodyAsksForACaptive()
    {
        TestGame game = Liked(Open(2));
        game.Caught("nature", 3, obeys: false);
        game.Between(Elves, Orcs, new("cold-war"));
        Assert.DoesNotContain(Many(game, 300), quest => quest.Asks is AsksCaptive);
    }

    [Fact]
    public void AnEventBringsOneBesideAllPlaces()
    {
        TestGame game = Open();
        game.Do(change => change.AddSideQuest(new(FactionWork.Loan) { Weeks = 1, Besides = [new HoldingLoot(new("wood"), Amount.Of(9), new("common"))] }));
        SideQuest extra = game.Now.SideQuests().Single();
        Assert.Equal((Board.Extra, extra.Week, 1), (extra.Board, extra.LastWeek, extra.Loot.Count));
        game.Do(TradeModule.SideQuestsCome);
        Assert.Equal(2, game.Now.SideQuests().Count);
    }

    [Fact]
    public void TheSameWeekBringsTheSame()
    {
        TestGame game = Open(2, 3, SecondBoard), other = game.Copy();
        game.Do(TradeModule.SideQuestsCome);
        other.Do(TradeModule.SideQuestsCome);
        Assert.Equal(game.Now.SideQuests(), other.Now.SideQuests());
        game.SaveAndLoad();
        Assert.Equal(other.Now.SideQuests(), game.Now.SideQuests());
    }
}
