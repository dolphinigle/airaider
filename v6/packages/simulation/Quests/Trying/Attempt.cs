using System.Diagnostics;
using Misfits.Core;
using Misfits.Fight;

namespace Misfits.Quests;

/// <summary>How it went for a squad that was only tried.</summary>
/// <param name="Walk">As it ended. A gate never stops it: how likely they pass is known without trying.</param>
/// <param name="FellIn">The first room in which one of them fell.</param>
/// <param name="IsHurt">Somebody comes home wounded, with the gates counted.</param>
/// <param name="Dealt">What they did in the last fight they were in.</param>
internal sealed record Went(Walk Walk, int? FellIn, bool IsHurt, Amount Dealt);

/// <summary>
/// A squad before a quest, ready to walk it as often as somebody likes: by the rules of the real walk, and nothing in the game changes. A wound they
/// get on the way doesn't weaken them in the next fight: that is the only thing left out.
/// </summary>
internal sealed class Attempt
{
    private readonly Reading _reading;
    private readonly Walk _start;
    private readonly Seq<Fighter> _ready;
    private readonly Seq<Amount> _most;
    private readonly Seq<CheckAhead> _checks;
    private readonly Bout?[] _bouts;
    private readonly Seq<Share>? _foesLeft;
    private readonly Share _rest, _costs;

    public Attempt(Reading reading, Quest quest, Seq<Goer> squad) : this(reading, reading.SetOut(quest, reading.AsTheyLeave(quest, squad)), foesLeft: null) { }

    /// <param name="start">They are on the way already.</param>
    /// <param name="foesLeft">They are in the middle of a fight, and its foes have so much left of their HP. None: they stand at the next room's door.</param>
    public Attempt(Reading reading, Walk start, Seq<Share>? foesLeft)
    {
        (_reading, _start, _foesLeft) = (reading, start, foesLeft);
        Quest quest = start.Quest;
        Seq<Goer> squad = start.Squad.Select(walker => new Goer(walker.Unit, walker.Item)).ToSeq();
        _ready = reading.Ready(_start);
        _most = _ready.Select(fighter => fighter.MaxHp).ToSeq();
        _checks = reading.ChecksAhead(quest, squad);
        _bouts = [.. quest.Rooms.Select(room => room is FightRoom fight ? reading.BoutIn(quest, fight, _ready) : null)];
        (_rest, _costs) = (reading.The<QuestNumbers>().Rest, reading.The<FoeNumbers>().Costs);
    }

    public Seq<CheckAhead> Checks => _checks;

    /// <summary>How likely they get past every check ahead that could end the quest.</summary>
    public Unrounded Gates => _checks.Where(check => check.Room >= _start.Rooms && _start.Quest.Rooms[check.Room] is HazardRoom { Hazard: Holds.Gate }).Aggregate(Unrounded.One, (all, check) => all * check.Chance);

    /// <summary>How much of all their HP they have left.</summary>
    public Unrounded LeftOf(Walk walk) => Unrounded.Sum(walk.Squad.Select(walker => Unrounded.Of(walker.Hp))) / Unrounded.Sum(_most.Select(Unrounded.Of));

    /// <summary>Once without luck.</summary>
    /// <param name="foesHit">So hard, of what they do.</param>
    public Went OnAverage(Share foesHit) => Go(_ => Luck.Average, (_, chance) => chance, foesHit);

    /// <summary>Once with test dice.</summary>
    public Went Once(DiceBox dice) => Go(room => Luck.Thrown(dice, _start.Quest.Id.Number, room), (room, chance) => dice("check", _start.Quest.Id.Number, room).Chance(chance) ? Share.All : Share.None, Share.All);

    private Went Go(Func<int, Luck> luckIn, Func<int, Share, Share> passes, Share foesHit)
    {
        Walk walk = _start;
        int? fellIn = null;
        bool isHurt = false, isShut = false;
        Amount dealt = Amount.Zero;
        for (int room = walk.Rooms; room < walk.Quest.Rooms.Count && walk.End is null; room++)
            switch (walk.Quest.Rooms[room])
            {
                case FightRoom fight:
                    Bout bout = _bouts[room]!;
                    if (_foesLeft is { } left && room == _start.Rooms) bout = bout with { Foes = bout.Foes.Zip(left, (foe, has) => foe with { Hp = foe.Hp * has }).Where((_, number) => left[number] > Share.None).ToSeq() };
                    if (foesHit != Share.All) bout = bout with { Foes = bout.Foes.Select(foe => foe with { Hit = foe.Hit * foesHit }).ToSeq() };
                    BattleRecord record = _reading.TryFight(bout with { Squad = walk.Line(_ready) }, luckIn(room));
                    dealt = record.Squad.Aggregate(Amount.Zero, (sum, one) => sum + one.Dealt);
                    if (record.Squad.Any(one => one.IsDown)) (fellIn, isHurt) = (fellIn ?? room, isHurt || !isShut);
                    walk = walk.Fought(fight, record);
                    if (record.IsWon) walk = walk.Rested(_most, _rest);
                    break;
                case CheckRoom check:
                    Share passed = passes(room, _checks.First(one => one.Room == room).Chance);
                    bool isGate = check is HazardRoom { Hazard: Holds.Gate };
                    isShut |= isGate && passed == Share.None;
                    isHurt |= !isShut && passed == Share.None && check is HazardRoom { Hazard: Holds.Wound };
                    walk = walk.Checked(check, _most, isGate ? Share.All : passed, _costs);
                    break;
                case TreasureRoom: walk = walk with { Rooms = walk.Rooms + 1, End = WalkEnd.Won }; break;
                default: throw new UnreachableException();
            }
        return new(walk, fellIn, isHurt, dealt);
    }
}
