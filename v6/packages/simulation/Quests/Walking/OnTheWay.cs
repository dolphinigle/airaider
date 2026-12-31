using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>
/// What each room does to a squad. Nothing here changes the game or throws dice: whoever asks brings the luck, so the same rules hold for the
/// real walk and for one that is only tried.
/// </summary>
internal static class OnTheWay
{
    /// <summary>At the gate: everybody with all their HP, unless something lies on the quest.</summary>
    public static Walk SetOut(this Reading reading, Quest quest, Seq<Goer> squad)
    {
        Share hp = quest.Conditions.Aggregate(Share.All, (sum, one) => sum + reading.Def(one.What).StartHp);
        return new(quest, squad.Select(goer => new Walker(goer.Unit, goer.Item, AtLeastOne(reading.FighterOf(goer.Unit, goer.Item).MaxHp * hp), reading.WoundsOf(goer.Unit).Count)).ToSeq(), 0, Share.All, Amount.Zero, []);
    }

    /// <summary>Everybody with all their HP and what makes them hit harder or softer all quest long.</summary>
    public static Seq<Fighter> Ready(this Reading reading, Walk walk)
    {
        Seq<Seq<Factor>> factors = reading.SquadFactors(walk.Quest, walk.Squad.Select(walker => walker.Unit).ToSeq());
        return walk.Squad.Select((walker, number) => reading.FighterOf(walker.Unit, walker.Item) with { Factors = factors[number] }).ToSeq();
    }

    /// <summary>The same people as they go into the next fight.</summary>
    public static Seq<Fighter> Line(this Walk walk, Seq<Fighter> ready)
    {
        Seq<Factor> found = walk.Strength == Share.All ? [] : [new(Core.Line.Of(walk.Strength > Share.All ? "quests/factors/stronger" : "quests/factors/weaker"), walk.Strength)];
        return walk.Squad.Zip(ready, (walker, fighter) => fighter with { Hp = Least(walker.Hp, fighter.MaxHp), IsItemSpent = walker.IsItemSpent, Factors = [.. fighter.Factors, .. found] }).ToSeq();
    }

    public static Bout BoutIn(this Reading reading, Quest quest, FightRoom room, Seq<Fighter> line) =>
        new(line, room.Foes, reading.EnemyOf(quest), quest.Difficulty, quest.Level) { Mods = quest.Mods, FoeHp = room.FoeHp * reading.FoeHpOf(quest) };

    /// <summary>After the fight: whoever fell is up again with hardly any HP, and what a check gave or took is used up. Lost, it is the end.</summary>
    public static Walk Fought(this Walk walk, FightRoom room, BattleRecord record) => walk with
    {
        Squad = walk.Squad.Zip(record.Squad, (walker, came) => walker with { Hp = came.IsDown ? Amount.Of(1) : came.Hp, IsItemSpent = came.IsItemSpent }).ToSeq(),
        Rooms = walk.Rooms + 1,
        Strength = Share.All,
        Gold = record.IsWon ? walk.Gold + room.Gold : walk.Gold,
        End = record.Outcome switch { Outcome.WipedOut => WalkEnd.WipedOut, Outcome.Stalled => WalkEnd.Stalled, _ => null },
    };

    /// <summary>Once a fight is won, everybody gets some of their HP back.</summary>
    /// <param name="most">All that each can have by now: a wound may have made it less.</param>
    public static Walk Rested(this Walk walk, Seq<Amount> most, Share back) => walk with
    {
        Squad = walk.Squad.Zip(most, (walker, all) => walker with { Hp = Least(walker.Hp + all * back, all) }).ToSeq(),
    };

    /// <param name="passed">All or nothing; on average, something between.</param>
    /// <param name="fight">What an ordinary fight takes of the squad's HP. Hazards are measured by it.</param>
    public static Walk Checked(this Walk walk, CheckRoom room, Seq<Amount> most, Share passed, Share fight)
    {
        Share failed = Share.All - passed;
        walk = walk with { Rooms = walk.Rooms + 1 };
        return room switch
        {
            HazardRoom { Hazard: Holds.Hurt } hurt => walk with { Squad = walk.Squad.Zip(most, (walker, all) => walker with { Hp = AtLeastOne(Least(walker.Hp, all) - all * (hurt.Size * fight) * failed) }).ToSeq() },
            HazardRoom { Hazard: Holds.Healing } healing => walk.Healed(most, most.Aggregate(Amount.Zero, (sum, all) => sum + all) * (healing.Size * fight) * passed),
            HazardRoom { Hazard: Holds.Strength } strength => walk with { Strength = walk.Strength * (Share.All + strength.Size * passed) },
            HazardRoom { Hazard: Holds.Weakness } weakness => walk with { Strength = (Unrounded.Of(walk.Strength) / (Share.All + weakness.Size * failed)).ToShare() },
            HazardRoom { Hazard: Holds.Gate } when passed == Share.None => walk with { End = WalkEnd.ShutOut },
            _ => walk,
        };
    }

    /// <summary>The most hurt first, until nothing is left of it.</summary>
    private static Walk Healed(this Walk walk, Seq<Amount> most, Amount left)
    {
        Walker[] squad = [.. walk.Squad];
        foreach (int number in Enumerable.Range(0, squad.Length).OrderBy(number => (Unrounded.Of(squad[number].Hp) / Unrounded.Of(most[number])).ToShare()))
        {
            Amount gets = Least(left, most[number] - Least(squad[number].Hp, most[number]));
            squad[number] = squad[number] with { Hp = squad[number].Hp + gets };
            left -= gets;
        }
        return walk with { Squad = squad.ToSeq() };
    }

    private static Amount Least(Amount one, Amount other) => one < other ? one : other;

    private static Amount AtLeastOne(Amount hp) => hp < Amount.Of(1) ? Amount.Of(1) : hp;
}
