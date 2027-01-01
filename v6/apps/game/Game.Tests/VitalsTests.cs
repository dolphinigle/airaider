using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>The bars of a fight say what its record says.</summary>
public sealed class VitalsTests
{
    private static readonly Who Us = new(Side.Squad, 0), Foe = new(Side.Foes, 0);

    private static BattleRecord Fight(params Blow[] blows)
    {
        Fighter one = new(new(1), new("melee"), Amount.Of(100), Amount.Of(100), Amount.Of(10), Amount.Of(5), Time.OfSeconds(2), Share.None, new("attack"), [], new("physical"));
        Foe other = new(new("fighter"), Rank.Normal, new("attack"), [], [], Amount.Of(50), Amount.Of(10), Time.OfSeconds(4));
        Bout bout = new([one], [other], new("bandits"), new("easy"), 1);
        return new(Outcome.Won, Time.OfSeconds(10), [new Began(Time.Start, bout, [new(Us, Amount.Of(100), Amount.Of(100)), new(Foe, Amount.Of(50), Amount.Of(50))]), .. blows], []);
    }

    private static Acted Strikes(int second, Who by, Who who, int before, int after, params Done[] does) => new(Time.OfSeconds(second), by, new("attack"), null, false,
        [new(who, Amount.Of(before - after), Amount.Of(before), Amount.Of(after), Match.Usual, Amount.Zero, after == 0, Force.Small)], does.ToSeq());

    [Fact]
    public void AShieldIsGoneWithTheNextHit()
    {
        Shielded shield = new(Time.OfSeconds(1), Us, Us, Amount.Of(20));
        Acted hit = Strikes(2, Foe, Us, 100, 90);
        Vitals vitals = new(Fight(shield, hit));
        vitals.Take(new(ShownPart.Lands, shield));
        Assert.Equal((1f, .2f), (vitals.All[Us].Share, vitals.All[Us].Shielded));
        vitals.Take(new(ShownPart.Leaves, hit));
        Assert.Equal(1f, vitals.All[Us].Share);
        vitals.Take(new(ShownPart.Lands, hit));
        Assert.Equal((.9f, 0f), (vitals.All[Us].Share, vitals.All[Us].Shielded));
    }

    [Fact]
    public void WhatLastsGoesWithItsTime()
    {
        Acted hit = Strikes(2, Us, Foe, 50, 40, new Weakened(Foe, Share.Percent(20), Time.OfSeconds(3)), new Poisoned(Foe, Amount.Of(6), 6));
        Vitals vitals = new(Fight(hit));
        vitals.Take(new(ShownPart.Lands, hit));
        Assert.Equal([Lasting.Weakened, Lasting.Poisoned], vitals.On(Foe, 4.9));
        Assert.Equal([Lasting.Poisoned], vitals.On(Foe, 5.1));
        vitals.Take(new(ShownPart.Lands, new Fell(Time.OfSeconds(5), Foe, Us)));
        Assert.Empty(vitals.On(Foe, 5.1));
        Assert.True(vitals.All[Foe].IsDown);
    }

    /// <summary>However often somebody is pushed back: as they strike it is full, and right after it is empty.</summary>
    [Fact]
    public void TheGoldBarIsFullAsTheyStrike()
    {
        Charges charges = new(Fight(Strikes(1, Us, Foe, 50, 40), Strikes(5, Us, Foe, 40, 30)));
        Assert.Equal(.5f, charges.Of(Us, 0), .001f); // the first attack comes sooner than the others
        Assert.InRange(charges.Of(Us, .999), .99f, 1f);
        Assert.Equal(0, charges.Of(Us, 1), .001f);
        Assert.Equal(.5f, charges.Of(Us, 3), .001f);
        Assert.InRange(charges.Of(Us, 4.999), .99f, 1f);
        Assert.Equal(.5f, charges.Of(Us, 6), .001f); // no further one in the record
        Assert.Equal(1, charges.Of(Foe, 9), .001f); // who never comes to strike is ready and waits
    }

    [Fact]
    public void TheClockWaitsForWhatIsSeenOneAfterTheOther()
    {
        FightClock clock = new();
        clock.Mark(1, Time.OfSeconds(2));
        clock.Mark(3, Time.OfSeconds(2)); // together with the first, seen later
        clock.Mark(4, Time.OfSeconds(6));
        Assert.Equal([0, 1, 2, 2, 4, 6, 6], new[] { 0, .5, 1, 2.5, 3.5, 4, 50 }.Select(clock.At));
    }
}
