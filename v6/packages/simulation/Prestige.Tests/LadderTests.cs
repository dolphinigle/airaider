using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Modules;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Work;
using Xunit;
using static Misfits.Prestige.Tests.Earning;

namespace Misfits.Prestige.Tests;

public sealed class LadderTests
{
    private static readonly Key<Tier> Unknown = new("unknown"), Obscure = new("obscure"), Noticed = new("noticed"), WellKnown = new("well-known");
    private readonly TestGame _game = Company.New(Library);

    [Fact]
    public void EveryRungPaysOnceAndThoseThatBeginATierWaitForItsEvent()
    {
        Seq<Fact> told = _game.Earns(30);
        Assert.Equal(["step-15", "rung-1", "rung-2", "rung-3"], told.OfType<RungReached>().Select(rung => rung.Rung.Name));
        Assert.Equal([Obscure, Noticed], told.OfType<TierReached>().Select(tier => tier.Tier));
        Assert.Equal([new ManpowerLimitMoved(Amount.Of(5), Amount.Of(6))], told.OfType<ManpowerLimitMoved>());
        Assert.Empty(told.OfType<TierRegained>());
        Assert.Empty(_game.Now.Unopened());
        Assert.Equal([Obscure, Noticed], _game.Now.TiersWaiting());

        // That of 31 begins no tier, so it gives at once.
        Assert.Equal(["rung-4", "rung-5"], _game.Earns(35).OfType<RungReached>().Select(rung => rung.Rung.Name));
        Assert.Equal(1, Assert.Single(_game.Now.Inventoried()).HowMany);
        _game.Earns(20);
        Assert.Empty(_game.Earns(35).OfType<RungReached>());
        Assert.Equal(1, Assert.Single(_game.Now.Inventoried()).HowMany);
    }

    [Fact]
    public void TheEventOfATierBringsWhatItsFirstRungGives()
    {
        _game.Earns(30);
        Key<Good>[] goods = [new("wood"), new("water"), new("vegetables")];
        Amount[] before = [.. goods.Select(good => _game.Now.Held(Holdings.Of(good)))];
        _game.Do(change => change.GiveTierReward(Obscure));
        Assert.All(goods.Zip(before), one => Assert.Equal(one.Second + Amount.Of(10), _game.Now.Held(Holdings.Of(one.First))));
        _game.Do(change => change.GiveTierReward(Noticed));
        Assert.Equal(Star.Highest, Assert.Single(_game.Now.Unopened(), find => find.Kind == FindKind.Recruit).Star);
        Assert.Empty(_game.Now.TiersWaiting());
        Assert.Throws<InvalidOperationException>(() => _game.Do(change => change.GiveTierReward(Obscure)));
    }

    [Fact]
    public void ACaptiveIsARecruitAsLongAsNobodyCouldBeHeld()
    {
        TestGame open = new(GameModules.All());
        open.Do(change => change.Found([Company.Dormitory, Company.WorkYard, Gate, new("war-room")]));
        Assert.Equal((FindKind.Captive, FindKind.Recruit), (Brings(_game), Brings(open)));

        static FindKind Brings(TestGame game)
        {
            game.Reaches(102);
            return Assert.Single(game.Do(change => change.GiveTierReward(WellKnown)).OfType<FindCame>()).Kind;
        }
    }

    [Fact]
    public void WithLessPrestigeTheTierAndTheManpowerGoAndTheRewardsStay()
    {
        _game.Earns(50);
        Assert.Equal((Amount.Of(8), 4), (_game.Now.ManpowerLimit().Total, _game.Now.TierNow().Order));
        Assert.Equal(4, _game.Now.WorldLevel());

        PrestigeShort onGrace = Assert.Single(_game.Earns(40).OfType<PrestigeShort>());
        Assert.Equal((Amount.Zero, true, Amount.Of(8)), (onGrace.By, onGrace.OnGrace, _game.Now.ManpowerLimit().Total));
        _game.HasNoGraceLeft();
        Seq<Fact> told = _game.Earns(25);
        Assert.Equal(new TierLost(new("mentioned"), Obscure), Assert.Single(told.OfType<TierLost>()));
        Assert.Equal(new ManpowerLimitMoved(Amount.Of(8), Amount.Of(5)), Assert.Single(told.OfType<ManpowerLimitMoved>()));
        Assert.Equal(2, _game.Now.WorldLevel());
        Assert.Equal(new TierRegained(Obscure, Noticed), Assert.Single(_game.Earns(30).OfType<TierRegained>()));
    }

    [Fact]
    public void AtTheTopFortyCanWorkAndTheWorldIsAtItsHardest()
    {
        Assert.Equal((Unknown, 1, Amount.Of(5)), (_game.Now.TierNow().Key, _game.Now.WorldLevel(), _game.Now.ManpowerLimit().Total));
        _game.Reaches((int)(_game.Now.Rungs()[^1].At.Hundredths / 100));
        Assert.Equal((21, 21, Amount.Of(40)), (_game.Now.TierNow().Order, _game.Now.WorldLevel(), _game.Now.ManpowerLimit().Total));
        Assert.Null(_game.Now.NextRung());
    }

    /// <summary>The Prestige, manpower and tier of Prestige.md's table.</summary>
    [Theory]
    [InlineData("well-known", 102, 12)]
    [InlineData("reputable", 143, 13)]
    [InlineData("admired", 376, 19)]
    [InlineData("legendary", 3999, 37)]
    [InlineData("legends-tier-1", 4899, 39)]
    public void EachTierBeginsWithItsRung(string tier, int prestige, int limit)
    {
        _game.Reaches(prestige - 1);
        Assert.NotEqual(tier, _game.Now.TierNow().Key.Name);
        _game.Reaches(prestige);
        Assert.Equal((tier, Amount.Of(limit)), (_game.Now.TierNow().Key.Name, _game.Now.ManpowerLimit().Total));
    }

    [Fact]
    public void AConditionCanAskForTheTier()
    {
        _game.Reaches(30);
        Assert.Equal((true, false), (Holds(Noticed), Holds(WellKnown)));

        bool Holds(Key<Tier> tier) => _game.Now.Holds([new TierAtLeast(tier)], Cast.Nobody);
    }
}
