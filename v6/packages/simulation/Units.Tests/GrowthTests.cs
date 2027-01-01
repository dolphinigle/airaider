using Misfits.Asks;
using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

public sealed class GrowthTests
{
    private static readonly Key<Skill> Cooking = new("cooking"), Melee = new("melee");
    private readonly TestGame _game = New();
    private readonly Id<Unit> _cook;

    public GrowthTests()
    {
        _cook = _game.Joined(Standing.Merc);
        Has(Cooking, 6, 1);
        _game.Do(change => change.Put(UnitState.Units, _cook, change.Now.Unit(_cook) with { MainSkill = Cooking }));
    }

    [Theory]
    [InlineData(1, 6)]
    [InlineData(5, 18)]
    [InlineData(19, 201)]
    [InlineData(20, 603)]
    [InlineData(21, 1_809)]
    public void EachLevelTakesMoreXpAndFromTwentyOnThreeTimesAsMuch(int level, int xp) => Assert.Equal(Amount.Of(xp), _game.Now.XpToRise(level));

    [Theory]
    [InlineData(2, 12)]
    [InlineData(6, 16)]
    [InlineData(9, 19)]
    [InlineData(10, int.MaxValue)]
    public void StarsSayHowFarASkillRisesEasily(int halves, int level) => Assert.Equal(level, _game.Now.CapOf(new(halves)));

    [Fact]
    public void AWeekOfWorkTeachesFourTimesAsMuchFarBelowWhatTheyCouldReach()
    {
        Has(Cooking, 6, 5);
        Carry(9);
        Amount week = _game.Now.XpOfAWeek(5);
        Assert.Equal(new(112), week); // 18 XP in 16.07 weeks
        Assert.Equal([new XpGained(_cook, Cooking, week * 4, Teacher.Work, Unlearned.None)], Give(week, Teacher.Work));
        Assert.Equal(week, Counted(Give(week, Teacher.Lesson)));
        Carry(6);
        Assert.Equal(week, Counted(Give(week, Teacher.Work)));
    }

    [Fact]
    public void WhatIsLeftAfterALevelCountsAsItDoesInTheNext()
    {
        Has(Cooking, 6, 5);
        Carry(8); // three below: times four; at 7 only one below
        Seq<Fact> told = Give(Amount.Of(20), Teacher.Quest);
        // 4.5 fill level 5, 6 fill level 6, the last 9.5 count once.
        Assert.Equal([new SkillLevelRose(_cook, Cooking, 6), new SkillLevelRose(_cook, Cooking, 7), new LevelRose(_cook, 7)], told.Where(fact => fact is not XpGained));
        Assert.Equal(new(Star.Of(3), 7, new(950)), Own());
        Assert.Equal(new(18_00 + 24_00 + 950), Counted(told));
        Assert.Equal(1, _game.Now.Unit(_cook).LevelRoseIn);
    }

    [Theory]
    [InlineData(16, 1_000)]
    [InlineData(17, 300)]
    [InlineData(18, 100)]
    [InlineData(19, 30)]
    [InlineData(20, 10)]
    [InlineData(23, 10)]
    public void PastItsStarsLittleIsLeft(int level, long hundredths)
    {
        Has(Cooking, 6, level);
        Assert.Equal(new(hundredths), Counted(Give(Amount.Of(100), Teacher.Item)));
    }

    [Fact]
    public void AtWhatMoraleCarriesTheBarFillsOnceAndWaits()
    {
        Carry(3);
        Assert.Equal(Unlearned.Full, Give(Amount.Of(1_000), Teacher.Item).OfType<XpGained>().Single().Why);
        Assert.Equal(new(Star.Of(3), 3, _game.Now.XpToRise(3)), Own());
        Assert.Equal(new XpGained(_cook, Cooking, Amount.Zero, Teacher.Item, Unlearned.Full), Assert.Single(Give(Amount.Of(5), Teacher.Item)));
        // It comes when Morale does, one level and no more.
        Assert.Equal([new SkillLevelRose(_cook, Cooking, 4), new LevelRose(_cook, 4)], Carry(6));
        Assert.Equal(new(Star.Of(3), 4, Amount.Zero), Own());
        Carry(2);
        Assert.Equal(new XpGained(_cook, Cooking, Amount.Zero, Teacher.Work, Unlearned.AboveCarried), Assert.Single(Give(Amount.Of(5), Teacher.Work)));
        Assert.Equal((4, 2), (_game.Now.LevelOf(_cook), _game.Now.LevelNow(_cook)));
    }

    [Fact]
    public void WhoeverIsOnVacationLearnsNothingAndDoesNotRise()
    {
        TestGame game = Resting.Game();
        Id<Unit> unit = game.Joined(Standing.Merc);
        Key<Skill> skill = game.Now.Unit(unit).MainSkill;
        game.Do(change =>
        {
            change.SetCarried(unit, 1, 1);
            change.GiveXp(unit, skill, Amount.Of(100), Teacher.Lesson);
        });
        game.Do(change => change.ChangeStanding(unit, Standing.Thrall)); // who rests here
        Assert.Equal(new XpGained(unit, skill, Amount.Zero, Teacher.Event, Unlearned.Resting), Assert.Single(game.Do(change => change.GiveXp(unit, skill, Amount.Of(5), Teacher.Event))));
        Assert.Empty(game.Do(change => change.SetCarried(unit, 5, 5)));
        game.Do(change => change.ChangeStanding(unit, Standing.Captive));
        Assert.Equal(2, game.Do(change => change.SetCarried(unit, 5, 5)).Count);
    }

    [Fact]
    public void ASkillTheyDoNotHaveTakesNoXp()
    {
        Key<Skill> none = _game.Now.Defs<Skill>().First(skill => !_game.Now.SkillsOf(_cook).ContainsKey(skill.Key)).Key;
        Assert.Equal(Unlearned.NoSuchSkill, Assert.IsType<XpGained>(Assert.Single(_game.Do(change => change.GiveXp(_cook, none, Amount.Of(5), Teacher.Item)))).Why);
        Assert.Equal(Amount.Zero, _game.Now.WorkingLevel(_cook, none).Total);
    }

    [Fact]
    public void AttributesRaiseASkillAndSayWhy()
    {
        Points(("constitution", 1_200), ("intelligence", 1_100));
        Has(Cooking, 6, 6);
        Sum<Amount> level = _game.Now.WorkingLevel(_cook, Cooking);
        Assert.Equal(new(666), level.Total); // 6 times 1.11
        Assert.Equal([("units/attributes/constitution/name", 10_000), ("units/attributes/intelligence/name", 1_000)], level.Why.Select(why => (why.Why.Key, why.Share.Parts)));
        Carry(4);
        Assert.Equal(new(444), _game.Now.WorkingLevel(_cook, Cooking).Total);
        // Intelligence is nothing to whoever fights.
        if (_game.Now.SkillsOf(_cook).ContainsKey(Melee)) return;
        _game.Do(change => change.AddSkill(change.Dice("test"), _cook, Melee, Star.Of(2)));
        Assert.Equal(new(100), _game.Now.WorkingLevel(_cook, Melee).Total);
    }

    [Fact]
    public void HpComeFromLevelAndConstitution()
    {
        Points(("constitution", 1_200));
        Has(Cooking, 6, 5);
        Assert.Equal(Amount.Of(153), _game.Now.HpOf(_cook).Total); // 150 times 1.02
        Carry(1);
        Assert.Equal(Amount.Of(51), _game.Now.HpOf(_cook).Total);
    }

    [Fact]
    public void AStarIsRaisedAndLoweredWithinItsLimits()
    {
        Has(Cooking, 4, 7);
        Assert.Equal([new StarChanged(_cook, Cooking, Star.Of(2), new(5))], _game.Do(change => change.RaiseStar(_cook, Cooking, Star.Of(3))));
        Assert.Equal(7, Own().Level);
        _game.Do(change => change.RaiseStar(_cook, Cooking, Star.Of(3)));
        Assert.Empty(_game.Do(change => change.RaiseStar(_cook, Cooking, Star.Of(3))));
        _game.Do(change =>
        {
            for (int one = 0; one < 10; one++) change.LowerStar(_cook, Cooking);
        });
        Assert.Equal(_game.Now.Def(Cooking).LeastStar, Own().Star);
    }

    [Fact]
    public void ANewSkillBeginsAtLevelOneAndOthersCanBeForgotten()
    {
        Key<Skill> alchemy = new("alchemy");
        _game.Do(change => change.Put(UnitState.Skills, _cook, change.Now.SkillsOf(_cook).Remove(alchemy)));
        SkillAdded added = Assert.IsType<SkillAdded>(Assert.Single(_game.Do(change => change.AddSkill(change.Dice("test"), _cook, alchemy, Star.Of(1)))));
        Assert.True(added.Star >= Star.Of(3));
        Assert.Equal(OwnSkill.New(added.Star), _game.Now.SkillsOf(_cook)[alchemy]);
        Seq<Key<Skill>> can = _game.Now.CanForget(_cook);
        Assert.Contains(alchemy, can);
        Assert.DoesNotContain(can, skill => skill.Name is "nature" or "athletics" || skill == _game.Now.Unit(_cook).MainSkill);
        Assert.Equal([new SkillForgotten(_cook, alchemy)], _game.Do(change => change.ForgetSkill(_cook, alchemy)));
        Assert.Throws<InvalidOperationException>(() => _game.Do(change => change.ForgetSkill(_cook, new("nature"))));
    }

    [Fact]
    public void ASecondSkillForFightingBringsItsStyleAndTakesItAlong()
    {
        Id<Unit> fighter = _game.Make(1, AMerc with { Leans = [new SkillLean(Surely, Melee, Star.Of(5))] })[0];
        _game.Do(change =>
        {
            foreach (Key<Skill> other in change.Now.CanForget(fighter)) change.ForgetSkill(fighter, other);
        });
        Attack before = _game.Now.AttackOf(fighter);
        Assert.Null(_game.Now.Unit(fighter).OtherStyle);
        _game.Do(change => change.AddSkill(change.Dice("test"), fighter, new("magic"), Star.Of(2)));
        Assert.Equal(new Key<Skill>("magic"), _game.Now.Def(_game.Now.Unit(fighter).OtherStyle!.Value).Class);
        _game.Do(change => change.ForgetSkill(fighter, new("magic")));
        Assert.Equal((null, before), (_game.Now.Unit(fighter).OtherStyle, _game.Now.AttackOf(fighter)));
    }

    [Fact]
    public void AnotherAttackKeepsClassAndStyle()
    {
        Id<Unit>[] fighters = _game.Make(40, AMerc with { Leans = [new SkillLean(Surely, Melee, Star.Of(5))] });
        Attack[] before = [.. fighters.Select(unit => _game.Now.AttackOf(unit))];
        _game.Do(change =>
        {
            foreach (Id<Unit> unit in fighters) change.DealAttack(change.Dice("test", unit.Number), unit);
        });
        Attack[] after = [.. fighters.Select(unit => _game.Now.AttackOf(unit))];
        Assert.Equal(before.Select(attack => (attack.Class, attack.Style)), after.Select(attack => (attack.Class, attack.Style)));
        Assert.True(before.Zip(after).Count(both => both.First.Move != both.Second.Move) > 25);
    }

    [Fact]
    public void AnAttributeMovesTowardsTheMiddle()
    {
        Id<Unit>[] many = _game.Make(400, AMerc);
        Points(many, ("strength", 1_500), ("dexterity", 500), ("constitution", 1_000), ("intelligence", 1_000), ("charisma", 1_000));
        AttributeMoved[] moved = [.. _game.Do(change =>
        {
            foreach (Id<Unit> unit in many) change.MoveAttribute(change.Dice("test", unit.Number), unit);
        }).Cast<AttributeMoved>()];
        Assert.DoesNotContain(moved, one => one.Up.Name == "strength" || one.Down.Name == "dexterity" || one.Up == one.Down);
        Assert.InRange(moved.Count(one => one.Up.Name == "dexterity"), 190, 260); // 121 of 229
        Assert.InRange(moved.Count(one => one.Down.Name == "strength"), 200, 330);
    }

    private OwnSkill Own() => _game.Now.SkillsOf(_cook)[Cooking];

    private void Has(Key<Skill> skill, int halves, int level) => _game.Do(change => change.Put(UnitState.Skills, _cook, change.Now.SkillsOf(_cook).SetItem(skill, new(new(halves), level, Amount.Zero))));

    private Seq<Fact> Carry(int level) => _game.Do(change => change.SetCarried(_cook, level, level));

    private Seq<Fact> Give(Amount xp, Teacher from) => _game.Do(change => change.GiveXp(_cook, Cooking, xp, from));

    private static Amount Counted(Seq<Fact> told) => told.OfType<XpGained>().Single().Xp;

    private void Points(params (string Attribute, long Hundredths)[] points) => Points([_cook], points);

    /// <summary>With nothing else that would change an attribute.</summary>
    private void Points(Id<Unit>[] units, params (string Attribute, long Hundredths)[] points) => _game.Do(change =>
    {
        foreach (Id<Unit> unit in units)
        {
            ImmutableSortedDictionary<Key<AttributeKind>, Amount> all = change.Now.Defs<AttributeKind>().ToImmutableSortedDictionary(kind => kind.Key, _ => Amount.Of(10));
            foreach ((string attribute, long hundredths) in points) all = all.SetItem(new(attribute), new(hundredths));
            change.Put(UnitState.Units, unit, change.Now.Unit(unit) with { People = new("southerner"), Traits = [], Attributes = all });
            change.Put(UnitState.Attacks, unit, change.Now.AttackOf(unit) with { Passive = null });
        }
    });

    /// <summary>Stands in for Vacation: here every thrall rests.</summary>
    private sealed class Resting : Module
    {
        public static TestGame Game() => new(new Calendar.CalendarModule(), new AsksModule(), new UnitsModule(), new Fight.FightModule(), new Resting());

        public override void Add(Registry to) => to.Gives((reading, stat) => stat == UnitsModule.Growth
            ? reading.Thralls().Select(unit => new Bonus(Line.Of("test/rests"), new OneUnit(unit)) { Times = Share.None })
            : []);
    }
}
