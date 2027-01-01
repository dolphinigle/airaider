using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.Epithets.Tests;

/// <summary>What the tests of Epithets do again and again: deeds made up, as the quest would have told them.</summary>
internal static class Doings
{
    public static readonly Key<Difficulty> Hard = new("hard"), Nightmare = new("nightmare");
    public static readonly Key<Skill> Melee = new("melee"), Cooking = new("cooking");

    /// <summary>A quest of three, with one fight against bandits and its boss. Ours win unhurt, and nobody does anything.</summary>
    public static Walk AQuest(this TestGame game, Key<Difficulty> difficulty, params Id<Unit>[] squad)
    {
        RoomAt room = new("r1", null);
        Id<Quest> id = default;
        game.Do(change => id = change.NewId<Quest>());
        Quest quest = new(id, Origin.Ordinary, difficulty, 9, squad.Length, PlaceOf(game, "bandits"), game.Now.Defs<Weather>()[0].Key, 12, Amount.Of(100), Amount.Of(100), [new FightRoom(room, [], Amount.Zero) { IsLast = true }], game.Now.Week());
        return new(quest, squad.Select(unit => new Walker(unit, null, Amount.Of(100), game.Now.WoundsOf(unit))).ToSeq(), 1, Share.All, Amount.Zero, []) { End = WalkEnd.Won, Fights = [AFight(game, squad)] };
    }

    public static Key<Place> PlaceOf(TestGame game, string enemy) => game.Now.Defs<Place>().First(place => place.Enemy.Name == enemy).Key;

    /// <summary>They struck down the boss, from a tenth of its HP.</summary>
    public static Walk Boss(this Walk walk, Id<Unit> by, Func<LastBlow, LastBlow>? how = null) => walk.InTheLastFight(fight =>
    {
        LastBlow blow = new(by, KilledBy.Blow, Amount.Of(10), Amount.Of(100));
        blow = how is null ? blow : how(blow);
        return fight with { OnBoss = blow, Squad = fight.Squad.Select(one => one.Unit == by ? one with { Struck = [.. one.Struck, blow.How] } : one).ToSeq() };
    });

    /// <summary>In the last fight somebody did something else.</summary>
    public static Walk Did(this Walk walk, Id<Unit> who, Func<InFight, InFight> otherwise) => walk.InTheLastFight(fight => fight with { Squad = fight.Squad.Select(one => one.Unit == who ? otherwise(one) : one).ToSeq() });

    public static Walk Struck(this Walk walk, Id<Unit> who, int foes) => walk.Did(who, one => one with { Struck = [.. one.Struck, .. Enumerable.Repeat(KilledBy.Blow, foes)] });

    public static Walk Fell(this Walk walk, int foesDown, params Id<Unit>[] who) => who.Index().Aggregate(walk, (all, one) => all.Did(one.Item, did => did with { Hp = Amount.Zero, Fell = one.Index + 1, FoesDownThen = foesDown }));

    /// <summary>Before the boss there was a fight like this one.</summary>
    public static Walk AlsoFought(this Walk walk, Func<FightSummary, FightSummary> otherwise) => walk with { Fights = [otherwise(walk.Fights[^1] with { OnBoss = null, IsLast = false }), .. walk.Fights] };

    public static Walk Against(this Walk walk, TestGame game, string enemy) => walk with { Quest = walk.Quest with { Place = PlaceOf(game, enemy) } };

    public static Walk Tries(this Walk walk, Id<Unit> who, string skill, bool isPassed, Share? chance = null, string? prize = null) => walk with
    {
        Quest = walk.Quest with { Rooms = [.. walk.Quest.Rooms, new PrizeRoom(new("r1", null), "c1", new(skill), new HoldingLoot(new("gold"), Amount.Of(5), prize is null ? null : new(prize)))] },
        Checks = [.. walk.Checks, new(walk.Quest.Rooms.Count, who, new(skill), chance ?? Share.Percent(50), isPassed, [])],
    };

    public static Walk Takes(this Walk walk, Id<Unit> who, string item) => walk with { Squad = walk.Squad.Select(one => one.Unit == who ? one with { Item = new Key<BattleItem>(item) } : one).ToSeq() };

    /// <summary>The week ends, and this is who earned what.</summary>
    public static Seq<EpithetEarned> Ends(this TestGame game)
    {
        Seq<EpithetEarned> told = game.Do(EpithetsModule.Look).OfType<EpithetEarned>().ToSeq();
        game.NextWeek();
        return told;
    }

    public static Seq<string> EndsWith(this TestGame game, Id<Unit> unit) => game.Ends().Where(one => one.Unit == unit).Select(one => one.Epithet.Name).ToSeq();

    /// <summary>A wound of this kind, as bad as they come.</summary>
    public static Id<Injury> Ruined(this TestGame game, Id<Unit> unit, string kind)
    {
        Id<Injury> wound = default;
        game.Do(change => wound = change.Wounds(unit, kind, 5));
        return wound;
    }

    public static void Converts(this TestGame game, Id<Unit> teacher, Id<Unit> captive, int weeks) => game.Do(change => change.Tell(new Converted(captive, Standing.Merc, teacher, weeks)));

    private static Walk InTheLastFight(this Walk walk, Func<FightSummary, FightSummary> otherwise) => walk with { Fights = [.. walk.Fights.Take(walk.Fights.Count - 1), otherwise(walk.Fights[^1])] };

    private static FightSummary AFight(TestGame game, Id<Unit>[] squad) =>
        new(0, Outcome.Won, default, squad.Select(unit => new InFight(unit, game.Now.AttackOf(unit).Class, game.Now.AttackOf(unit).IsImprovised, [], Amount.Of(60), Amount.Of(100))).ToSeq()) { IsLast = true };
}
