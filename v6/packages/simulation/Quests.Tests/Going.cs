using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using static Misfits.Quests.Tests.Questing;

namespace Misfits.Quests.Tests;

/// <summary>Three who go on a quest whose rooms a test lays out itself: Ann fights, Bob shoots, Cid cooks, each as well as the quest asks. Nobody knows any magic.</summary>
public abstract class Going
{
    protected static readonly RoomAt Here = new("r1", null);
    protected static readonly Key<Skill> Cooking = new("cooking");
    protected static readonly Key<BattleItem> Rope = new("climbing-rope"), Map = new("map"), Whetstone = new("whetstone");

    protected readonly TestGame _game = Company.With(Arsenal, 2, new Key<UpgradeKind>("arsenal/climbing-ropes"), new Key<UpgradeKind>("arsenal/map-shelf"));
    protected readonly Id<Unit> _ann, _bob, _cid;
    protected readonly Quest _card;

    protected Going()
    {
        _ann = _game.JoinsPlain(Standing.Merc, "melee", 10);
        _bob = _game.JoinsPlain(Standing.Merc, "ranged", 10);
        _cid = _game.JoinsPlain(Standing.Thrall, "cooking", 10);
        foreach ((Id<Unit> unit, string skill) in new[] { (_ann, "melee"), (_bob, "ranged") })
            _game.FightsWith(unit, new(new(skill), Star.Lowest, new("attack"), []) { Style = _game.Now.Defs<Style>()[0].Key }, skill);
        _game.FightsWith(_cid, new(new("melee"), Star.Lowest, new("attack"), []), "cooking");
        _game.Hold(("gold", 0), ("stone", 1000), ("rope", 1000), ("parchment", 1000));
        _card = _game.Comes(Medium) with { Level = 10, Mods = [], Work = Amount.Of(5) };
    }

    protected Amount HpOf(Id<Unit> unit) => _game.Now.HpOf(unit).Total;

    protected Quest Of(params QuestRoom[] rooms) => _card with { Rooms = rooms.ToSeq() };

    protected void Picks(Quest card, params Id<Unit>[] squad)
    {
        _game.Do(change => change.Put(QuestState.Board, card.Id, card));
        _game.Must(new PickQuest(card.Id));
        foreach (Id<Unit> unit in squad) _game.Must(new PutInSquad(unit, 3));
    }

    protected Walk Leaves(Quest card)
    {
        Picks(card, _ann, _bob, _cid);
        _game.Do(QuestsModule.SquadLeaves);
        return _game.Now.WalkNow()!;
    }

    protected Walk Goes(Quest card)
    {
        Picks(card, _ann, _bob, _cid);
        Walks();
        return _game.Now.WalkNow()!;
    }

    protected Fact[] Walks()
    {
        List<Fact> facts = [.. _game.Do(QuestsModule.SquadLeaves)];
        foreach (Step room in QuestsModule.Rooms(_game.Now).ToArray()) facts.AddRange(_game.Do(room));
        facts.AddRange(_game.Do(QuestsModule.SquadHome));
        return [.. facts];
    }

    protected static HoldingLoot Gold(int gold) => new(Holdings.Gold, Amount.Of(gold), null);

    protected static PrizeRoom Prize(Loot prize, string skill = "cooking") => new(Here, "c1", new(skill), prize);

    protected static HazardRoom Hazard(Holds what, string skill, int percent = 0) => new(Here, "c1", new(skill), what, Share.Percent(percent));

    protected static TreasureRoom Treasure(int gold) => new(Here, Amount.Of(gold), []);

    protected static FightRoom Fight(int strength, Rank rank = Rank.Normal) => new(Here, [Foe(strength) with { Rank = rank }], Amount.Zero);

    /// <summary>One with ten times as much HP and a hit as hard.</summary>
    protected static Foe Foe(int strength) => new(new("balanced-fighter"), Rank.Normal, new("attack"), [], [], Amount.Of(10 * strength), Amount.Of(strength), Time.OfSeconds(2));
}
