using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Quests.Tests.Questing;

namespace Misfits.Quests.Tests;

/// <summary>What happens on a quest and how it comes home: Quests.md rules 22 to 33.</summary>
public sealed class WalkTests : Going
{
    [Fact]
    public void AFullSquadLeavesAndItsGoodsAreGone()
    {
        Picks(Of(Prize(Gold(100)), Treasure(50)), _ann, _bob, _cid);
        _game.Must(new Pack(_ann, Whetstone));
        Amount cost = Assert.Single(_game.Now.PackCost().Pays).HowMuch;
        SquadLeft left = _game.Do(QuestsModule.SquadLeaves).OfType<SquadLeft>().Single();
        Assert.Equal([_ann, _bob, _cid], left.Squad.Select(walker => walker.Unit));
        Assert.Equal(Amount.Of(1000) - cost, _game.Held("stone"));
        Assert.All(new[] { _ann, _bob, _cid }, unit => Assert.Equal(new(DutyKind.OnQuest, _game.Now.Week()), _game.Now.DutyOf(unit)));
        Assert.Equal(Plan.None, _game.Now.PlanNow());
    }

    [Fact]
    public void WhatIsGoneStaysAtHome()
    {
        Picks(Of(Treasure(50)), _ann, _bob, _cid);
        _game.Must(new Pack(_ann, Whetstone));
        _game.Must(new Pack(_bob, Rope));
        _game.Hold(("stone", 0));
        SquadLeft left = _game.Do(QuestsModule.SquadLeaves).OfType<SquadLeft>().Single();
        Assert.Equal([new Goer(_ann, Whetstone)], left.Without);
        Assert.Equal([null, Rope, null], left.Squad.Select(walker => walker.Item));
    }

    [Fact]
    public void ASquadThatIsNotFullIsLetGo()
    {
        Picks(Of(Treasure(50)), _ann, _cid);
        Assert.Empty(_game.Do(QuestsModule.SquadLeaves).OfType<SquadLeft>());
        Assert.Equal((null, Plan.None, null), (_game.Now.DutyOf(_ann), _game.Now.PlanNow(), _game.Now.WalkNow()));
        Assert.Empty(QuestsModule.Rooms(_game.Now));
        Assert.Empty(_game.Do(QuestsModule.SquadHome));
        Assert.NotNull(_game.Now.Quest(_card.Id));
    }

    [Fact]
    public void APrizeIsTheirsOrLost()
    {
        Assert.Equal(Amount.Of(150), Goes(Of(Prize(Gold(100)), Treasure(50))).Gold);
        Walk without = Goes(Of(Prize(Gold(100), "magic"), Treasure(50)));
        Assert.Equal((Amount.Of(50), true, false), (without.Gold, without.IsWon, without.Checks[0].IsPassed));
    }

    [Fact]
    public void AGateEndsIt()
    {
        Walk open = Goes(Of(Hazard(Holds.Gate, "cooking"), Treasure(50))), shut = Goes(Of(Prize(Gold(100)), Hazard(Holds.Gate, "magic"), Treasure(50)));
        Assert.Equal((WalkEnd.Won, WalkEnd.ShutOut), (open.End, shut.End));
        // What they had is theirs.
        Assert.Equal((Amount.Of(100), 2), (shut.Gold, shut.Rooms));
    }

    /// <summary>The level beside the chance is the one the chance was worked out with.</summary>
    [Fact]
    public void WhoIsHurtTriesWithLess()
    {
        Amount whole = _game.Now.WorkingLevel(_cid, Cooking).Total;
        for (int wound = 0; _game.Now.WorkingLevel(_cid, Cooking).Total == whole; wound++)
        {
            _game.HealAll(_cid);
            _game.Do(change => change.Wound(change.Dice("which wound", wound), _cid, Star.Of(3)));
        }
        Amount hurt = _game.Now.WorkingLevel(_cid, Cooking).Total;
        Assert.True(hurt < whole);
        Assert.Equal(hurt, Goes(Of(Hazard(Holds.Weakness, "cooking", 10), Treasure(50))).Checks[0].Level);
    }

    [Fact]
    public void WhoeverTriedIsWounded()
    {
        Goes(Of(Hazard(Holds.Wound, "cooking"), Treasure(50)));
        Assert.Empty(_game.Now.WoundsOf(_cid));
        Quest card = Of(Hazard(Holds.Wound, "magic"), Treasure(50));
        Goes(card);
        Assert.Equal(_game.Now.WoundStar(card), Assert.Single(_game.Now.WoundsOf(_ann)).Star);
    }

    [Fact]
    public void AHurtTakesItsPartOfAllTheirHp()
    {
        Walk walk = Goes(Of(Hazard(Holds.Hurt, "magic", 75), Treasure(50)));
        Assert.All(walk.Squad, walker => Assert.Equal(HpOf(walker.Unit) - HpOf(walker.Unit) * new Share(11_250), walker.Hp));
    }

    [Fact]
    public void AHealingGoesToTheMostHurt()
    {
        // Each loses 45%; three times 15% of all come back, and none of it is wasted on whoever is whole.
        Walk walk = Goes(Of(Hazard(Holds.Hurt, "magic", 300), Hazard(Holds.Healing, "cooking", 100), Treasure(50)));
        Assert.Equal([HpOf(_ann), HpOf(_bob) * Share.Percent(55), HpOf(_cid) * Share.Percent(55)], walk.Squad.Select(walker => walker.Hp));
    }

    [Fact]
    public void AStrengtheningIsForTheNextFightAlone()
    {
        Quest card = Of(Hazard(Holds.Strength, "cooking", 50), Fight(1), Fight(1), Treasure(50));
        Walk walk = Leaves(card);
        _game.Do(QuestsModule.Rooms(_game.Now).First());
        Assert.Equal(Share.Percent(150), _game.Now.WalkNow()!.Strength);
        FightEnded first = Next(), second = Next();
        Assert.Contains(first.Bout.Squad[0].Factors, factor => factor.Times == Share.Percent(150));
        Assert.Empty(second.Bout.Squad[0].Factors);

        FightEnded Next() => _game.Do(QuestsModule.Rooms(_game.Now).First()).OfType<FightEnded>().Single();
    }

    [Fact]
    public void AfterAFightTheyRest()
    {
        Leaves(Of(Fight(60), Treasure(50)));
        FightEnded fight = _game.Do(QuestsModule.Rooms(_game.Now).First()).OfType<FightEnded>().Single();
        Assert.True(fight.Record.IsWon);
        Assert.All(fight.Bout.Squad.Index(), one =>
        {
            CameOut came = fight.Record.Squad[one.Index];
            Amount rested = (came.IsDown ? Amount.Of(1) : came.Hp) + one.Item.MaxHp * Share.Percent(15);
            Assert.Equal(rested < one.Item.MaxHp ? rested : one.Item.MaxHp, fight.HpAfter[one.Index]);
        });
        Assert.Contains(fight.Record.Squad, came => came.Hp < HpOf(_ann));
    }

    [Fact]
    public void WhoFallsIsWoundedAndALostFightIsTheEnd()
    {
        Walk walk = Goes(Of(Prize(Gold(100)), Fight(100_000), Treasure(50)));
        Assert.Equal((WalkEnd.WipedOut, Amount.Of(100)), (walk.End, walk.Gold));
        Assert.All(walk.Squad, walker => Assert.Single(_game.Now.WoundsOf(walker.Unit)));
        FightSummary fight = Assert.Single(walk.Fights);
        Assert.Equal([1, 2, 3], fight.Squad.Select(one => one.Fell!.Value).Order());
        Assert.All(fight.Squad, one => Assert.Equal(KilledBy.Blow, one.FellBy));
        Assert.Null(fight.OnBoss);
        // They are all here still: nobody dies.
        Assert.All(walk.Squad, walker => Assert.True(_game.Now.IsHere(walker.Unit)));
    }

    [Fact]
    public void WhoStruckTheLastBlowIsKnown()
    {
        FightSummary fight = Assert.Single(Goes(Of(Fight(40, Rank.Boss), Treasure(50))).Fights);
        InFight one = Assert.Single(fight.Squad, one => one.Struck.Count > 0);
        Assert.Equal((one.Unit, KilledBy.Blow), (fight.OnBoss!.Unit, fight.OnBoss.How));
        Assert.True(fight.OnBoss.Hp > Amount.Zero);
    }

    [Theory]
    [InlineData(300, 0, 200, 120, 1)] // who heals counts as much as who strikes
    [InlineData(300, 0, 200, 99, 0)]
    [InlineData(300, 0, 300, 0, 1)] // both alike, and the second struck somebody down
    [InlineData(0, 0, 0, 0, null)]
    public void TheMostValuableDealtAndGaveTheMost(int dealt, int healed, int otherDealt, int otherHealed, int? who)
    {
        Walk walk = Goes(Of(Fight(40), Treasure(50)));
        FightSummary fight = walk.Fights[0];
        InFight[] were = [.. fight.Squad.Select(one => one with { Dealt = Amount.Zero, Healed = Amount.Zero, Struck = [] })];
        were[0] = were[0] with { Dealt = Amount.Of(dealt), Healed = Amount.Of(healed) };
        were[1] = were[1] with { Dealt = Amount.Of(otherDealt), Healed = Amount.Of(otherHealed), Struck = fight.Squad.Single(one => one.Struck.Count > 0).Struck };
        Assert.Equal(who is { } index ? were[index].Unit : null, (walk with { Fights = [fight with { Squad = [.. were] }] }).MostValuable);
        Assert.Null((walk with { Squad = [walk.Squad[0]] }).MostValuable);
    }

    [Fact]
    public void GoldComesHomeByWhoWent()
    {
        _game.Becomes(_ann, who => who with { Attributes = who.Attributes.SetItem(new("charisma"), who.Attributes[new("charisma")] + Amount.Of(6)) });
        _game.IsOnly(_cid, "greedy");
        Picks(Of(Treasure(487)), _ann, _bob, _cid);
        Assert.Equal(Share.Percent(111), _game.Now.GoldOf(_game.Now.Quest(_card.Id)!).Total);
        QuestEnded ended = Walks().OfType<QuestEnded>().Single();
        Assert.Equal((Amount.Of(541), Amount.Of(541)), (ended.Gold, _game.Held("gold")));
    }

    [Fact]
    public void AGoodWeekAndABountyBringMoreGold()
    {
        Quest card = Of(Treasure(100)) with { Conditions = [new(new("land-s-good-week"), Amount.Zero), new(new("bounty-on-an-enemy"), Amount.Zero)] };
        Goes(card);
        Assert.Equal(Amount.Of(180), _game.Held("gold"));
    }

    [Fact]
    public void WhatLiesOnAQuestIsOnItsFoesAndOnUs()
    {
        Quest card = Of(Fight(10), Treasure(50)) with { Conditions = [new(new("blood-moon"), Amount.Zero), new(new("land-in-danger"), Amount.Zero), new(new("dread-fog"), Amount.Zero)] };
        Walk walk = Leaves(card);
        Assert.All(walk.Squad, walker => Assert.Equal(HpOf(walker.Unit) * Share.Percent(50), walker.Hp));
        Assert.Equal(Share.Percent(165), _game.Do(QuestsModule.Rooms(_game.Now).First()).OfType<FightEnded>().Single().Bout.FoeHp);
    }

    [Fact]
    public void WhatTheyFoundLiesUnopened()
    {
        Loot chest = new CoveredLoot(new(FindKind.Chest, Star.Of(3)) { Worth = Amount.Of(5) }, new("rare")), item = new ItemLoot(new(new("new-attack")), new("common"));
        Goes(Of(Prize(chest), new TreasureRoom(Here, Amount.Zero, [item])));
        Find find = Assert.Single(_game.Now.Unopened());
        Assert.Equal((_game.Now.CalledOf(_card), true), (find.From.Says, find.From.WeWereThere));
        Assert.Equal(1, _game.Now.CountOf(new(new("new-attack"))));
    }

    [Fact]
    public void TheCardIsGoneAndAllIsTold()
    {
        Quest card = Of(Prize(Gold(100)), Fight(1), Treasure(50));
        Picks(card, _ann, _bob, _cid);
        Fact[] facts = Walks();
        Assert.Equal(3, facts.OfType<RoomEntered>().Count());
        Assert.Equal(new CurioMet(card.Place, "c1"), facts.OfType<CurioMet>().Single());
        Assert.Equal(new QuestWon(card), facts.OfType<QuestWon>().Single());
        Assert.Equal(new QuestGone(card, Ending.Won), facts.OfType<QuestGone>().Single());
        Assert.Null(_game.Now.Quest(card.Id));
        Picks(card with { Rooms = [Fight(100_000), Treasure(50)] }, _ann, _bob, _cid);
        facts = Walks();
        Assert.Empty(facts.OfType<QuestWon>());
        Assert.Equal(Ending.Lost, facts.OfType<QuestGone>().Single().How);
    }

    [Fact]
    public void ItCanBeAskedAboutUntilTheNextBoard()
    {
        Goes(Of(Fight(100_000), Treasure(50)));
        Role<Id<Unit>> who = new("who");
        Cast ann = Cast.Nobody.With(who, _ann);
        Condition[] asked = [new QuestWas { Won = false, Difficulty = Medium, AtHome = false }, new QuestWasAt(_card.Place), new QuestWasAgainst(_game.Now.EnemyOf(_card)), new QuestWeatherWas(_card.Weather), new WasInSquad(who), new FellOnQuest(who)];
        Assert.All(asked, one => Assert.True(_game.Now.Holds([one], ann)));
        Assert.False(_game.Now.Holds([new QuestWas { Won = true }], ann));
        Assert.False(_game.Now.Holds([new WasInSquad(who)], Cast.Nobody.With(who, _game.Joins(Standing.Merc))));
        _game.NextBoard();
        Assert.All(asked, one => Assert.False(_game.Now.Holds([one], ann)));
    }

    [Fact]
    public void SavedOnTheWayItEndsTheSame()
    {
        TestGame game = AllOpen();
        Id<Unit>[] squad = [.. Enumerable.Range(0, 3).Select(_ => game.JoinsPlain(Standing.Merc, "melee", 2))];
        Quest hard = game.Comes(Hard);
        game.Must(new PickQuest(hard.Id));
        foreach (Id<Unit> unit in squad) game.Must(new PutInSquad(unit, 3));
        game.Do(QuestsModule.SquadLeaves);
        game.Do(QuestsModule.Rooms(game.Now).First());
        TestGame other = game.Copy();
        other.SaveAndLoad();
        foreach (TestGame one in new[] { game, other })
        {
            foreach (Step room in QuestsModule.Rooms(one.Now).ToArray()) one.Do(room);
            one.Do(QuestsModule.SquadHome);
        }
        Assert.NotNull(game.Now.WalkNow()!.End);
        Assert.Equal(game.Now.WalkNow(), other.Now.WalkNow());
        Assert.Equal(game.Saved(), other.Saved());
    }

    [Fact]
    public void AFightThatNeverEndsSendsThemHome()
    {
        // It hardly hurts them and never falls.
        Foe wall = Foe(10_000_000) with { Hit = new(1) };
        Walk walk = Goes(Of(new FightRoom(Here, [wall], Amount.Of(5)), Treasure(50)));
        Assert.Equal((WalkEnd.Stalled, Amount.Zero), (walk.End, walk.Gold));
    }
}
