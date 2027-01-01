using Misfits.Core;
using Misfits.Fight;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Quests.Tests;

/// <summary>What is great about a fight, found in the blows of one that a test writes down itself. Everybody has 100 HP.</summary>
public sealed class FeatsTests
{
    private static readonly Id<Unit> Ann = new(1), Bob = new(2);
    private static readonly Who A = new(Side.Squad, 0), B = new(Side.Squad, 1), X = new(Side.Foes, 0), Y = new(Side.Foes, 1), Z = new(Side.Foes, 2);

    private readonly TestGame _game = Company.New();

    [Fact]
    public void WhatOurBlowsDo()
    {
        Assert.Equal([new(Feat.FelledSeveral, Ann)], Found(Act(A, Hit(X, 100), Hit(Y, 100))));
        Assert.Equal([new(Feat.StruckAll, Bob)], Found(Act(B, Hit(X, 10), Hit(Y, 10), Hit(Z, 10))));
        Assert.Empty(Found(Act(B, Hit(X, 10), Hit(Y, 10))));
        Assert.Equal([new(Feat.StruckAll, Bob)], Found(Act(A, Hit(Z, 100)), Act(B, Hit(X, 10), Hit(Y, 10))));
        Assert.Equal([new(Feat.CriticalKill, Ann)], Found(Critical(A, Hit(X, 100))));
        Assert.Equal([new(Feat.Critical, Ann)], Found(Critical(A, Hit(X, 30))));
        Assert.Equal([new(Feat.FelledMany, Ann)], Found(Act(A, Hit(X, 100)), Act(A, Hit(Y, 100)), Act(A, Hit(Z, 100))));
        Assert.Equal([new(Feat.WoreDown, Bob)], Found(new Ticked(Time.Start, X, B, Hp(5), Hp(0), IsKill: true)));
        Assert.Equal([new(Feat.FelledSeveral, Bob)], Found(new BombThrown(Time.Start, B, new("dark-bomb"), new("dark"), [Hit(X, 100), Hit(Y, 100)])));
    }

    [Fact]
    public void WhatTheyDoForEachOther()
    {
        Assert.Equal([new(Feat.Shielded, Bob, Ann)], Found(new Shielded(Time.Start, A, B, Hp(20)), Act(X, Hit(A, 5) with { Blocked = Hp(20) })));
        Assert.Empty(Found(new Shielded(Time.Start, A, B, Hp(2)), Act(X, Hit(A, 5) with { Blocked = Hp(2) })));
        Assert.Empty(Found(new Shielded(Time.Start, A, A, Hp(20)), Act(X, Hit(A, 5) with { Blocked = Hp(20) })));
        Assert.Contains(new GreatMoment(Feat.Healed, Bob, Ann), Found(Act(X, Hit(A, 80)), Heals(A, B, 40)));
        Assert.DoesNotContain(Found(Act(X, Hit(A, 60)), Heals(A, B, 40)), great => great.Feat == Feat.Healed);
        Assert.DoesNotContain(Found(Act(X, Hit(A, 80)), Heals(A, A, 40)), great => great.Feat == Feat.Healed);
    }

    [Fact]
    public void WhatHappensToThem()
    {
        Assert.Equal([new(Feat.TookHugeBlow, Ann)], Found(Act(X, Hit(A, 40))));
        Assert.Equal([new(Feat.TookCritical, Ann)], Found(Critical(X, Hit(A, 20))));
        Assert.Equal([new(Feat.TookHugeBlow, Ann), new(Feat.BarelyStands, Ann)], Found(Act(X, Hit(A, 97))));
        // Whoever is down when it ends has something else to say.
        Assert.Empty(Found(down: true, Act(X, Hit(A, 100))));
        Assert.Equal([new(Feat.FelledLast, Ann), new(Feat.TookHugeBlow, Ann)], Found(Act(B, Hit(X, 100)), Act(B, Hit(Y, 100)), Act(Z, Hit(A, 80)), Act(A, Hit(Z, 100, before: 100))));
    }

    [Fact]
    public void OneIsToldAndOfALostFightNone()
    {
        (Bout bout, BattleRecord record) = Written(false, Critical(A, Hit(X, 100)), Act(X, Hit(A, 40)));
        GreatMoment?[] told = [.. Enumerable.Range(0, 80).Select(number => { GreatMoment? great = null; _game.Do(change => great = Feats.Of(bout, record, change.Now.Telling(), () => change.Dice("test", number))); return great; })];
        // Three to one: a perfect blow that fells is worth more words than a huge one that hits.
        Assert.InRange(told.Count(great => great?.Feat == Feat.CriticalKill), 50, 70);
        Assert.Equal(80, told.Count(great => great?.Feat is Feat.CriticalKill or Feat.TookHugeBlow));
        Assert.Null(Feats.Of(bout, record with { Outcome = Outcome.WipedOut }, _game.Now.Telling(), () => throw new InvalidOperationException("no dice are needed")));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void ABossCanFallToSomebodyWhoIsDown(bool isFirst)
    {
        Blow down = new Fell(Time.Start, A, Y);
        Blow[] boss = [new Ticked(Time.Start, X, A, Hp(5), Hp(0), IsKill: true), new Fell(Time.Start, X, A)];
        (Bout bout, BattleRecord record) = Written(isFirstDown: true, isFirst ? [down, .. boss] : [.. boss, down]);
        FightSummary fight = FightSummary.Of(0, bout with { Foes = [Foe with { Rank = Rank.Boss }, Foe, Foe] }, record);
        Assert.Equal(new LastBlow(Ann, KilledBy.Poison, Hp(5), Hp(100), WasDown: isFirst), fight.OnBoss);
    }

    private GreatMoment[] Found(params Blow[] blows) => Found(down: false, blows);

    private GreatMoment[] Found(bool down, params Blow[] blows)
    {
        (Bout bout, BattleRecord record) = Written(down, blows);
        return [.. Feats.AllOf(bout, record, _game.Now.Telling())];
    }

    private (Bout, BattleRecord) Written(bool isFirstDown, params Blow[] blows)
    {
        Bout bout = new([Fighter(Ann), Fighter(Bob)], [Foe, Foe, Foe], new("bandits"), new("easy"), 1);
        CameOut came = new(Hp(100), IsDown: false, IsItemSpent: false, Hp(0), Hp(0), Hp(0));
        return (bout, new(Outcome.Won, Time.OfSeconds(10), [new Began(Time.Start, bout, [.. new[] { A, B, X, Y, Z }.Select(who => new Stood(who, Hp(100), Hp(100)))]), .. blows], [came with { IsDown = isFirstDown }, came]));
    }

    private static Fighter Fighter(Id<Unit> unit) => new(unit, new("melee"), Hp(100), Hp(100), Hp(10), Hp(5), Time.OfSeconds(2), Share.None, new("attack"), [], new("physical"));

    private static Foe Foe => new(new("balanced-fighter"), Rank.Normal, new("attack"), [], [], Hp(100), Hp(10), Time.OfSeconds(2));

    private static Struck Hit(Who who, int damage, int before = 100) => new(who, Hp(damage), Hp(before), Hp(before - damage), Match.Usual, Hp(0), IsKill: before <= damage, Force.Small);

    private static Acted Act(Who by, params Struck[] struck) => new(Time.Start, by, new("attack"), new Key<DamageKind>("physical"), IsCritical: false, struck.ToSeq(), []);

    private static Acted Critical(Who by, params Struck[] struck) => Act(by, struck) with { IsCritical = true };

    private static Fight.Healed Heals(Who who, Who by, int hp) => new(Time.Start, who, HealedBy.Move, Hp(hp), Hp(hp)) { By = by };

    private static Amount Hp(int hp) => Amount.Of(hp);
}
