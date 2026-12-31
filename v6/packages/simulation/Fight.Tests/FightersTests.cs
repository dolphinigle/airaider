using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Fight.Tests;

/// <summary>What somebody of the company goes into a fight with.</summary>
public sealed class FightersTests
{
    private readonly TestGame _game = Company.New();

    [Theory]
    [InlineData(1, 5, 10)]
    [InlineData(11, 30, 60)]
    public void DamageGrowsWithTheLevel(int level, double damage, double hit)
    {
        Fighter one = Of("melee", level);
        Assert.Equal((Company.Much(damage), Company.Much(hit), new Time(2000), Share.Percent(5)), (one.Damage, one.Hit, one.Cooldown, one.Critical));
        Assert.Equal((_game.Now.HpOf(one.Unit).Total, one.MaxHp, new Key<DamageKind>("physical")), (one.Hp, one.Hp, one.Element));
    }

    [Theory]
    [InlineData("heavy-attack", 4000, 20.00)]
    [InlineData("quick-attack", 1000, 5.00)]
    [InlineData("attack", 1834, 10.00, "quick")]
    [InlineData("attack", 3000, 16.80, "heavy")]
    [InlineData("attack", 2000, 11.00, "potent")]
    [InlineData("attack", 2000, 12.10, "potent", "element")]
    [InlineData("heavy-attack", 6000, 33.60, "heavy")]
    [InlineData("slow-cleave", 4000, 20.00, "leeching")]
    public void MoveAndModsChangeCooldownAndHit(string move, int cooldown, double hit, params string[] mods)
    {
        Fighter one = Of("melee", 1, move, mods);
        Assert.Equal((new Time(cooldown), Company.Much(hit), Amount.Of(5)), (one.Cooldown, one.Hit, one.Damage));
    }

    [Fact]
    public void KeenAndSharpEyedHitCriticallyMoreOften()
    {
        Assert.Equal(Share.Percent(15), Of("melee", 1, "attack", "keen").Critical);
        Fighter one = Of("melee", 1, "attack", "keen");
        _game.IsOnly(one.Unit, "sharp-eyed");
        Assert.Equal(Share.Percent(20), _game.Now.FighterOf(one.Unit).Critical);
    }

    [Fact]
    public void TheTallHitHarderAndRarer()
    {
        Fighter one = Of("melee", 11);
        _game.IsOnly(one.Unit, "tall");
        Fighter tall = _game.Now.FighterOf(one.Unit);
        Assert.Equal((new Time(2100), one.Damage * Share.Percent(105)), (tall.Cooldown, tall.Damage));
    }

    [Fact]
    public void WhoIsNoFighterMakesDoWithTheirMainSkill()
    {
        Id<Unit> cook = _game.JoinsPlain(Standing.Merc, "cooking", 1);
        _game.FightsWith(cook, new(new("melee"), Star.Lowest, new("attack"), []), mainSkill: "cooking");
        Fighter one = _game.Now.FighterOf(cook);
        Assert.Equal((Company.Much(3.33), Company.Much(6.67), true), (one.Damage, one.Hit, one.IsImprovised));
    }

    [Fact]
    public void AWhetstoneAndAJackServeWhoeverHasThem()
    {
        Fighter one = Of("melee", 11);
        Fighter sharper = _game.Now.FighterOf(one.Unit, new("whetstone")), padded = _game.Now.FighterOf(one.Unit, new("padded-jack"));
        Assert.Equal((Company.Much(34.5), Company.Much(69), one.Hp), (sharper.Damage, sharper.Hit, sharper.Hp));
        Assert.Equal((one.Damage, one.Hp * Share.Percent(115)), (padded.Damage, padded.Hp));
        Assert.Equal(one, _game.Now.FighterOf(one.Unit));
    }

    [Theory]
    [InlineData("easy", 1, 5_000)]
    [InlineData("medium", 1, 20_750)]
    [InlineData("easy", 11, 25_475)] // relics 5%, mods 1.95 x 10%
    [InlineData("easy", 8, 15_770)] // relics 2%, mods 1.35 x 10%: between 6 and 11
    public void WhatAnOrdinaryFighterHasByThen(string difficulty, int level, long more) => Assert.Equal(new Share(more), _game.Now.ExpectedBonus(new(difficulty), level));

    private Fighter Of(string skill, int level, string move = "attack", params string[] mods)
    {
        Id<Unit> unit = _game.JoinsPlain(Standing.Merc, skill, level);
        _game.FightsWith(unit, new(new(skill), Star.Lowest, new(move), mods.Select(mod => new Key<Mod>(mod)).ToSeq()) { Style = _game.Now.Defs<Style>()[0].Key });
        return _game.Now.FighterOf(unit);
    }
}
