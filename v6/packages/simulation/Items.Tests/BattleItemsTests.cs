using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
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
        // A third of nine weeks' work, at ten gold each: 30 gold of stone.
        Amount work = Amount.Of(9);
        Key<BattleItem> whetstone = new("whetstone");
        Amount worth = _game.Now.WorthInGold(new Key<Good>("stone"));
        Assert.Equal(Rounding.UpToTenth(Amount.Of(30) / worth), Price(whetstone));
        _game.Do(change => change.Place(Arsenal, tier: 3, new(4, 0)));
        Assert.Equal(Rounding.UpToTenth(Amount.Of(25) / worth), Price(whetstone));
        Assert.Equal(2, _game.Now.UpkeepOf(new("melting-coating"), work).Count);
        Assert.All(_game.Now.Defs<BattleItem>(), item => Assert.All(_game.Now.UpkeepOf(item.Key, new(1)), price => Assert.Equal(new Amount(10), price.HowMuch)));

        Amount Price(Key<BattleItem> item) => Assert.Single(_game.Now.UpkeepOf(item, work)).HowMuch;
    }
}
