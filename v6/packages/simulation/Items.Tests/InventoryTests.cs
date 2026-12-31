using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Items.Tests.ItemGame;

namespace Misfits.Items.Tests;

public sealed class InventoryTests
{
    private readonly TestGame _game = ItemGame.New();

    [Theory]
    [InlineData("raise-skill", 3.0, "cooking", 525, 262)]
    [InlineData("book-of-skill", 3.0, "cooking", 1321, 660)]
    [InlineData("healing-potion", 2.0, null, 74, 37)]
    [InlineData("exalt-orb", 3.0, null, 55, 27)]
    public void AnItemSellsForHalfOfWhatItIsWorth(string kind, double star, string? skill, int worth, int gold)
    {
        Item item = _game.Gets(kind, star, skill is null ? null : new(skill));
        Assert.Equal(Amount.Of(worth), _game.Now.WorthOf(item));
        Amount before = _game.Now.Held(Holdings.Gold);
        Assert.Equal(new ItemSold(item, Amount.Of(gold)), Assert.Single(_game.Must(new SellItem(item)).OfType<ItemSold>()));
        Assert.Equal(before + Amount.Of(gold), _game.Now.Held(Holdings.Gold));
        Assert.Equal(0, _game.Now.CountOf(item));
        Assert.Equal([item], _game.Now.EverGained());
    }

    [Fact]
    public void TheSameItemsLieTogetherAndAreKeptInASave()
    {
        Item cooking = _game.Gets("raise-skill", 3, Cooking);
        _game.Gets("raise-skill", 3, Cooking);
        Item lore = _game.Gets("raise-skill", 4, Lore), potion = _game.Gets("healing-potion", 2);
        _game.SaveAndLoad();
        Assert.Equal([(lore, 1), (cooking, 2), (potion, 1)], _game.Now.Inventoried());
    }

    [Fact]
    public void ThereAreNoItemsThatCannotBe()
    {
        Assert.Throws<ArgumentException>(() => _game.Gets("raise-skill", 3));
        Assert.Throws<ArgumentException>(() => _game.Gets("raise-skill", 1, Cooking));
        Assert.Throws<ArgumentException>(() => _game.Gets("new-attack", 3));
        Assert.Throws<ArgumentException>(() => _game.Gets("healing-potion", 2, Cooking));
    }

    [Fact]
    public void TheFirstWarehouseBringsOneUncommonItem()
    {
        TestGame bare = Company.New();
        BuildingBuilt built = new(Warehouse, new(3, 0));
        bare.Do(change => change.Tell(new BuildingBuilt(new("farm"), new(3, 0))));
        Assert.Empty(bare.Now.Inventoried());
        bare.Do(change => change.Tell(built));
        (Item item, int howMany) = Assert.Single(bare.Now.Inventoried());
        Assert.Equal((new Key<Rarity>("uncommon"), 1), (bare.Now.RarityOf(item), howMany));
        bare.Do(change => change.Tell(built));
        Assert.Single(bare.Now.Inventoried());
    }

    [Fact]
    public void WhatIsDrawnLiesWithinItsRaritiesAndRarerComesMoreSeldom()
    {
        Dictionary<int, int> drawn = [];
        _game.Do(change =>
        {
            Dice dice = change.Dice("test");
            for (int one = 0; one < 2000; one++)
            {
                Item item = change.GiveDrawnItem(dice, new("uncommon"), new("rare-plus"));
                // The kind is found there with that star, though the item itself may also be found as something more common.
                Assert.Contains(change.Now.Def(item.Kind).Found, found => change.Now.Def(found.Rarity).Order is >= 3 and <= 6);
                int order = change.Now.Def(change.Now.RarityOf(item)).Order;
                drawn[order] = drawn.GetValueOrDefault(order) + 1;
            }
        });
        Assert.True(drawn[3] > drawn[5]);
        Assert.All(drawn.Keys, order => Assert.InRange(order, 3, 6));
    }

    [Fact]
    public void ARiskyStarIsDrawnOnlyForSkillsItCanRaise() => _game.Do(change =>
    {
        Dice dice = change.Dice("test");
        ItemKind risky = change.Now.Def(new Key<ItemKind>("risky-star"));
        Key<Skill>?[] dealt = [.. Enumerable.Range(0, 400).Select(_ => change.Now.DealSkillFor(dice, risky, Company.Stars(2.5)))];
        Assert.InRange(dealt.Count(skill => skill is null), 150, 250);
        Assert.All(dealt.OfType<Key<Skill>>(), skill => Assert.True(change.Now.Def(skill).LeastStar < Company.Stars(2.5)));
    });
}
