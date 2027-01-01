using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Items;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Finds.Tests;

/// <summary>A budget becomes things: Finds.md rules 1 to 11, 13, 14.</summary>
public sealed class PullTests
{
    private readonly TestGame _game = Looting.FortWith("prison", "reliquary");

    [Fact]
    public void TwoThingsAtMostAndTheRestIsGold()
    {
        foreach (Seq<Loot> loot in Pull(new(Amount.Of(300), new("medium"), 8), 2000))
        {
            Loot[] things = [.. loot.Where(one => one.Rarity is not null)];
            Assert.True(things.Length <= 2);
            HoldingLoot[] gold = [.. loot.Where(one => one.Rarity is null).Cast<HoldingLoot>()];
            Assert.True(gold.Length <= 1 && gold.All(one => one.What == Holdings.Gold && one.HowMuch > Amount.Zero && one.HowMuch.Hundredths % 100 == 0));
            // Never more than the budget and what it varies in three draws.
            Assert.True(gold.Sum(one => one.HowMuch.Hundredths) <= 300_00 * 1.1 * 1.1 * 1.1);
        }
    }

    [Fact]
    public void LessThanAGoldIsNothing() => Assert.All(Pull(new(new(40), new("easy"), 1), 50), Assert.Empty);

    /// <summary>1 goods, 15.4 recruits, 2.97 captives, 223 relics, 1 book, 1.38 chests: 244.75 together.</summary>
    [Theory]
    [InlineData("recruit", null, null, 15.4 / 244.75)]
    [InlineData("relic", null, null, 223 / 244.75)]
    [InlineData("recruit", "recruit", null, 61.6 / 290.95)]
    [InlineData("goods", "goods", null, 4 / 247.75)]
    [InlineData("relic", null, "relic", 0.2 * 223 / 244.75)] // a fifth of its chance, not of its weight
    [InlineData("recruit", null, "relic", 15.4 / 21.75 * (1 - 0.2 * 223 / 244.75))] // the others share what it lost
    public void AtUncommonARowComesByItsWeight(string row, string? wanted, string? unwanted, double chance)
    {
        PullOrder order = new(Amount.Of(1000), new("easy"), 8)
        {
            Wanted = wanted is null ? [] : [new(wanted)],
            WantedTimes = 4,
            Unwanted = unwanted is null ? [] : [new(unwanted)],
            UnwantedTimes = Share.Percent(20),
        };
        Puller puller = new(_game.Now, order, ImmutableSortedDictionary<Key<Rarity>, int>.Empty.Add(new("uncommon"), 1), Share.None, isInChest: false);
        Assert.Equal(chance, puller.Chances()[new(row)].Parts / 100_000.0, 0.0001);
    }

    [Fact]
    public void WhatADrawBringsAndGoldAreTheWhole()
    {
        ImmutableSortedDictionary<Key<LootRow>, Share> chances = _game.Now.RowChances(new(Amount.Of(1000), new("easy"), 8));
        Assert.Equal(50_000.0, chances.Values.Sum(share => share.Parts), 10.0);
    }

    [Theory]
    [InlineData(1, 1)]
    [InlineData(7, 2)]
    [InlineData(16, 3)]
    [InlineData(17, 4)]
    public void GoodsAreOfTheLevelsTierAndWhole(int level, int tier)
    {
        HoldingLoot[] goods = [.. Pull(new(Amount.Of(200), new("easy"), level), 1000).Select(loot => loot[0]).OfType<HoldingLoot>().Where(one => one.Rarity is not null)];
        Assert.NotEmpty(goods);
        Assert.All(goods, one => Assert.Equal((tier, 0), (_game.Now.GoodOf(one.What)!.Tier, one.HowMuch.Hundredths % 100)));
        // At four fifths of their price.
        Assert.All(goods, one => Assert.InRange(one.HowMuch.Hundredths / 100.0 * _game.Now.WorthInGold(new(one.What.Name)).Hundredths / 100.0, 130, 276));
    }

    [Fact]
    public void AHundredGoldBuysTwentyFiveOfAFive()
    {
        Good good = _game.Now.Defs<Good>().First(one => one.Tier == 1);
        Amount five = _game.Now.WorthInGold(good.Key);
        LootRow goods = _game.Now.Def(new Key<LootRow>("goods"));
        // A budget of twenty of them, never varied by less than a tenth: 20 / 0.8 = 25.
        Seq<Loot>[] pulls = Pull(new(five * 20, new("easy"), 1) { Own = new([goods]) { GoldTimes = 0 } }, 400);
        Assert.InRange(pulls.Average(loot => loot.OfType<HoldingLoot>().Where(one => one.What == Holdings.Of(good.Key)).Select(one => one.HowMuch.Hundredths / 100.0).DefaultIfEmpty(25).Average()), 23.5, 26.5);
    }

    [Fact]
    public void ARelicIsWorthAllThatIsLeft()
    {
        CoveredLoot[] relics = [.. Pull(new(Amount.Of(400), new("hard"), 12) { Own = new([_game.Now.Def(new Key<LootRow>("relic"))]) { GoldTimes = 0 } }, 500).SelectMany(loot => loot).OfType<CoveredLoot>()];
        Assert.NotEmpty(relics);
        Assert.All(relics, relic => Assert.InRange(relic.Find.Worth!.Value, Amount.Of(360), Amount.Of(440)));
        // As many stars as its rarity has: Uncommon 1 or 1½, Legendary 5.
        Assert.All(relics.Where(relic => relic.Rarity == new Key<Rarity>("uncommon")), relic => Assert.True(relic.Find.Star <= Company.Stars(1.5)));
        Assert.All(relics.Where(relic => relic.Rarity == new Key<Rarity>("legendary")), relic => Assert.Equal(Star.Of(5), relic.Find.Star));
    }

    [Fact]
    public void NothingComesOfWhatIsntOpen()
    {
        TestGame bare = Looting.FortWith();
        Seq<Loot>[] pulls = bare.Many(4000, (change, dice) => change.Now.Pull(dice, new(Amount.Of(500), new("nightmare"), 15)));
        string[] names = [.. pulls.SelectMany(loot => loot).Select(Looting.NameOf).Distinct()];
        Assert.DoesNotContain("captive", names);
        Assert.DoesNotContain("reroll-orb", names);
        Assert.Contains("relic", names);
    }

    [Fact]
    public void ABookHasTheMostStarsThatCanBePaid()
    {
        ItemKind book = _game.Now.Def(new Key<ItemKind>("book-of-any-skill"));
        Seq<Loot>[] pulls = Pull(new(book.Worths[4], new("hard"), 12) { Own = new([_game.Now.Def(new Key<LootRow>("book-of-any-skill"))]) { GoldTimes = 0 } }, 500);
        Star[] stars = [.. pulls.Select(loot => loot.OfType<ItemLoot>().FirstOrDefault()?.Item.Star).OfType<Star>().Distinct().Order()];
        // A tenth less, and it is half a star less.
        Assert.Equal([book.Stars[3], book.Stars[4]], stars);
    }

    /// <summary>Medium: 40% is gold. Five times the weight: 2.0 of 2.6.</summary>
    [Fact]
    public void WhoLeansToGoldHasMoreDrawsOfIt()
    {
        PullOrder usual = new(Amount.Of(1000), new("medium"), 8);
        LootRow[] rows = [.. _game.Now.Defs<LootRow>()];
        Assert.Equal(0.6, Things(usual), 0.001);
        Assert.Equal(0.6 / 2.6, Things(usual with { Own = new(rows.ToSeq()) { GoldTimes = 5 } }), 0.001);

        double Things(PullOrder order) => _game.Now.RowChances(order).Values.Sum(share => share.Parts) / 100_000.0;
    }

    [Fact]
    public void LikedGoodsComeMoreOften()
    {
        Seq<Key<Good>> all = _game.Now.Defs<Good>().Where(good => good.Tier == 1).Select(good => good.Key).ToSeq();
        LootRow goods = _game.Now.Def(new Key<LootRow>("goods"));
        Seq<Loot>[] pulls = Pull(new(Amount.Of(500), new("easy"), 1) { Own = new([goods]) { GoldTimes = 0, Goods = [all[0]], GoodsTimes = 5 } }, 4000);
        HoldingLoot[] drawn = [.. pulls.SelectMany(loot => loot).OfType<HoldingLoot>().Where(one => one.Rarity is not null)];
        Assert.Equal(5.0 / (all.Count + 4), drawn.Count(one => one.What == Holdings.Of(all[0])) / (double)drawn.Length, 0.03);
    }

    [Fact]
    public void AnItemMayBeForAFewSkillsOnlyAndAsRareAsTheRowSays()
    {
        Seq<Key<Skill>> skills = [new("nature"), new("lore")];
        LootRow books = new(new("theirs"), Amount.Of(20), new HoldsItem(new("book-of-skill")) { Found = [new(new("uncommon"), [])], Skills = skills });
        ItemLoot[] drawn = [.. Pull(new(Amount.Of(900), new("hard"), 12) { Own = new([books]) { GoldTimes = 0 } }, 400).SelectMany(loot => loot).OfType<ItemLoot>()];
        Assert.Equal(skills.Order(), drawn.Select(one => one.Item.Skill!.Value).Distinct().Order());
        Assert.All(drawn, one => Assert.Equal(new Key<Rarity>("uncommon"), one.Rarity));
    }

    [Fact]
    public void PeopleFromAMediumQuestOfLevelTen()
    {
        // 1.54 throws, times 7.7 for what somebody of level 10 gets done: 11.96.
        LootOdds odds = _game.Now.OddsOf(new("medium"));
        long[] chances = [.. _game.Now.StarsFor(_game.Now.OrdinaryWorkAt(10) * odds.Throws).Select(one => one.Chance.Parts)];
        Assert.Equal([21_500, 26_100, 30_300, 14_700, 7_100], [Round(chances[..3].Sum()), Round(chances[3]), Round(chances[4]), Round(chances[5]), Round(chances[6])]);

        long Round(long parts) => (parts + 50) / 100 * 100;
    }

    [Fact]
    public void AUnitsRarityIsThatOfItsStar()
    {
        Assert.All(Pull(new(Amount.Of(60), new("nightmare"), 20), 3000).SelectMany(loot => loot).OfType<CoveredLoot>().Where(one => one.Find.Kind is FindKind.Recruit or FindKind.Captive), one =>
        {
            Assert.Equal(one.Find.Star.Halves, _game.Now.Def(one.Rarity!.Value).Order);
            Assert.True(one.Find.Star >= Star.Of(2));
        });
    }

    private Seq<Loot>[] Pull(PullOrder order, int times) => _game.Many(times, (change, dice) => change.Now.Pull(dice, order));
}
