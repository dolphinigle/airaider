using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Quests;
using Misfits.Views;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

internal enum PrizeStands
{
    /// <summary>Its place is empty.</summary>
    Ahead,
    /// <summary>It is tried for now.</summary>
    AtStake,
    Won,
    Lost,
}

/// <summary>How one of the squad stands at the moment that is being watched.</summary>
internal sealed record Counted(Amount Hp, Amount Most, float Shield, int Struck, Amount Dealt, int Wounds)
{
    public bool IsDown { get; init; }
    public float Share => Most.Hundredths == 0 ? 0 : Math.Clamp((float)((double)Hp.Hundredths / Most.Hundredths), 0, 1);
}

/// <summary>
/// The squad, what is won and how likely they win, as far as it has been watched. At every door it is what the quest itself says; between two doors it is
/// counted with what is seen, so that no number comes before its picture.
/// </summary>
internal sealed class Tally
{
    private readonly QuestShow _show;
    private readonly Func<Midway, Share?> _chance;
    private readonly Counted[] _squad;
    private readonly PrizeStands[] _prizes;
    private Midway _stands;
    private readonly HashSet<int> _hurt = [];
    private int _at;

    /// <param name="chance">How a quest ends from there on; it is worked out beside the game. None: not known yet.</param>
    public Tally(QuestShow show, Func<Midway, Share?> chance)
    {
        (_show, _chance, _squad, _prizes, _stands) = (show, chance, new Counted[show.Squad.Count], new PrizeStands[show.Prizes.Count], new(show.Walks[0]));
        Begins(0);
    }

    public event Action? Changed;
    /// <summary>Somebody has a new wound: whose place in the squad, and which.</summary>
    public event Action<int, WoundView>? Hurt;

    public IReadOnlyList<Counted> Squad => _squad;
    public IReadOnlyList<PrizeStands> Prizes => _prizes;
    public Amount Gold { get; private set; }
    /// <summary>The last that is known.</summary>
    public Share? Chance { get; private set; }

    /// <summary>Everything is won, and nothing is left but to go home.</summary>
    public bool IsComplete { get; private set; }

    public void Complete()
    {
        IsComplete = true;
        Changed?.Invoke();
    }

    /// <param name="stop">They stand at its door; behind the last one it is over.</param>
    public void Begins(int stop)
    {
        (_at, IsComplete) = (Math.Min(stop, _show.Walks.Count - 1), false);
        _hurt.Clear();
        Walk walk = _show.Walks[_at];
        foreach ((int place, Walker walker) in walk.Squad.AsEnumerable().Index())
        {
            InFight[] fought = [.. walk.Fights.SelectMany(fight => fight.Squad).Where(one => one.Unit == walker.Unit)];
            _squad[place] = new(walker.Hp, _show.Squad[place].MaxHp, 0, fought.Sum(one => one.Struck.Count), fought.Aggregate(Amount.Zero, (sum, one) => sum + one.Dealt),
                _show.Squad[place].Wounds + _show.Stops.Take(_at).Sum(past => past.Wounds.Count(wound => wound.Unit == walker.Unit)));
        }
        Gold = walk.Gold;
        foreach ((int number, PrizeView prize) in _show.Prizes.AsEnumerable().Index()) _prizes[number] = StandsOf(prize, walk);
        _stands = new(walk);
        Changed?.Invoke();
    }

    /// <summary>Once a picture.</summary>
    public void Ask()
    {
        if (_chance(_stands) is not { } known || known == Chance) return;
        Chance = known;
        Changed?.Invoke();
    }

    /// <summary>A moment of a fight, after it has been counted there.</summary>
    public void Take(Shown shown, Vitals vitals)
    {
        if (shown.Part != ShownPart.Lands) return;
        foreach (Who who in vitals.All.Keys.Where(who => who.Side == Side.Squad))
        {
            Vital now = vitals.All[who];
            _squad[who.Number] = _squad[who.Number] with { Hp = now.Hp, Shield = now.Shielded, IsDown = now.IsDown };
        }
        switch (shown.Blow)
        {
            case Acted { Struck.Count: > 0 } acted: Deals(acted.By, acted.Struck[shown.Number].HpBefore - acted.Struck[shown.Number].HpAfter); break;
            case BombThrown { Struck.Count: > 0 } bomb: Deals(bomb.By, bomb.Struck[shown.Number].HpBefore - bomb.Struck[shown.Number].HpAfter); break;
            case Ticked ticked: Deals(ticked.By, ticked.Damage); break;
            case StruckBack back: Deals(back.By, back.Damage); break;
            case Fell { By: { Side: Side.Squad } by, Who.Side: Side.Foes }:
                _squad[by.Number] = _squad[by.Number] with { Struck = _squad[by.Number].Struck + 1 };
                break;
        }
        if (shown.Blow is Fell { Who: { Side: Side.Squad } fallen }) Hurts(fallen.Number);
        if (shown.Blow is Fell or Rose or StoodUp) _stands = InFight(vitals);
        Changed?.Invoke();
    }

    /// <summary>What they got at this stop is told once, whoever asks for it first.</summary>
    public void Hurts(int place)
    {
        if (_at >= _show.Stops.Count || _show.Stops[_at].Wounds.FirstOrDefault(wound => wound.Unit == _show.Squad[place].Unit) is not { } wound || !_hurt.Add(place)) return;
        Set(place, _squad[place] with { Wounds = _squad[place].Wounds + 1 });
        Hurt?.Invoke(place, wound);
    }

    public void Has(int place, Amount hp) => Set(place, _squad[place] with { Hp = hp });

    public void Finds(Amount gold)
    {
        Gold += gold;
        Changed?.Invoke();
    }

    /// <summary>How it went with what there was to win at this stop.</summary>
    public void Decides(bool isWon)
    {
        foreach ((int number, PrizeView prize) in _show.Prizes.AsEnumerable().Index()) if (prize.Room == _at) _prizes[number] = isWon ? PrizeStands.Won : PrizeStands.Lost;
        Changed?.Invoke();
    }

    private void Set(int place, Counted stands)
    {
        _squad[place] = stands;
        Changed?.Invoke();
    }

    private void Deals(Who by, Amount damage)
    {
        if (by.Side == Side.Squad) _squad[by.Number] = _squad[by.Number] with { Dealt = _squad[by.Number].Dealt + damage };
    }

    private Midway InFight(Vitals vitals)
    {
        Walk door = _show.Walks[_at];
        return new(door with { Squad = door.Squad.Select((walker, place) => walker with { Hp = _squad[place].IsDown ? Amount.Zero : _squad[place].Hp }).ToSeq() },
            vitals.All.Where(one => one.Key.Side == Side.Foes).OrderBy(one => one.Key.Number).Select(one => one.Value.IsDown ? Share.None : new Share((int)(Share.Whole * (double)one.Value.Share))).ToSeq());
    }

    private PrizeStands StandsOf(PrizeView prize, Walk walk) => prize.Room >= walk.Rooms
        ? walk.End is not null ? PrizeStands.Lost : prize.Room == walk.Rooms && _show.Stops[prize.Room] is CheckStop ? PrizeStands.AtStake : PrizeStands.Ahead
        : _show.Stops[prize.Room] is CheckStop { IsPassed: false } ? PrizeStands.Lost : PrizeStands.Won;
}
