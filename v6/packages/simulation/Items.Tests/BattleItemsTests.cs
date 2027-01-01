using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Items.Tests.ItemGame;

namespace Misfits.Items.Tests;

public sealed class BattleItemsTests
{
    private readonly TestGame _game = ItemGame.New();

    [Fact]
    public void TheArsenalBringsTheWhetstoneAndItsUpgradesTheRest()
    {
        Assert.Empty(_game.Now.OpenBattleItems());
        _game.Do(change => change.Place(Arsenal, tier: 1, new(4, 0)));
        Assert.Equal(["whetstone"], _game.Now.OpenBattleItems().Select(item => item.Key.Name));
    }

    [Fact]
    public void OnlyWhoFightsSoCarriesWhatIsForOneClass()
    {
        Id<Unit> fighter = _game.JoinsWith(Standing.Merc, ("melee", 3), ("magic", 2)), cook = _game.JoinsWith(Standing.Merc, ("cooking", 3));
        Key<BattleItem> coating = new("venom-coating"), scroll = new("fire-ward-scroll"), rope = new("climbing-rope");
        Assert.Equal((true, false, true), (_game.Now.MayCarry(fighter, coating), _game.Now.MayCarry(fighter, scroll), _game.Now.MayCarry(fighter, rope)));
        Assert.All(_game.Now.Defs<BattleItem>(), item => Assert.Equal(item.OnlyFor is null, _game.Now.MayCarry(cook, item.Key)));
    }

    [Fact]
    public void UpkeepGoesByTheWorkOfTheQuestAndTheArsenal()
    {
        // A third of nine weeks' work in stone, each worth 0.19 of one: 15.79, up to the next tenth.
        Amount work = Amount.Of(9);
        Key<BattleItem> whetstone = new("whetstone");
        Assert.Equal(new Amount(15_80), Price(whetstone));
        // 7.4002: what is over counts, however little.
        _game.Do(change => change.Place(Arsenal, tier: 2, new(4, 0)));
        Assert.Equal(new Amount(7_50), Assert.Single(_game.Now.UpkeepOf(whetstone, new(4_64))).HowMuch);
        TestGame later = ItemGame.New();
        later.Do(change => change.Place(Arsenal, tier: 3, new(4, 0)));
        Assert.Equal(new Amount(13_20), Assert.Single(later.Now.UpkeepOf(whetstone, work)).HowMuch);
        Assert.Equal(2, later.Now.UpkeepOf(new("melting-coating"), work).Count);
        Assert.All(later.Now.Defs<BattleItem>(), item => Assert.All(later.Now.UpkeepOf(item.Key, new(1)), price => Assert.Equal(new Amount(10), price.HowMuch)));

        Amount Price(Key<BattleItem> item) => Assert.Single(_game.Now.UpkeepOf(item, work)).HowMuch;
    }
}
