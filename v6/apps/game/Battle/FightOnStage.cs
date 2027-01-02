using Godot;
using Misfits.Fight;
using Misfits.Game.Kit;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Battle;

/// <summary>Who they are in the great moments of a fight.</summary>
/// <param name="Squad">Front to back.</param>
/// <param name="Boss">None: there is none.</param>
internal sealed record FightCast(IReadOnlyList<HeroLook> Squad, BossName? Boss);

/// <summary>A whole fight on a stage: the blows, the bars over everybody, the numbers that fly up, the great moments, and what is heard.</summary>
internal sealed class FightOnStage
{
    private static readonly Color Stronger = new("#ff2346"), Weaker = new("#9b4dff");
    private readonly BattleStage _stage;
    private readonly Director _director;
    private readonly Bars _bars;
    private readonly HitNumbers _numbers;
    private readonly BossBar? _bossBar;
    private readonly Who _boss;

    /// <param name="madeOf">What each foe is made of.</param>
    /// <param name="begins">When on this timeline.</param>
    /// <param name="cast">None: the blows are shown, and no moment is held.</param>
    public FightOnStage(KitTools kit, BattleStage stage, BattleRecord record, IReadOnlyList<string> madeOf, Timeline time, double begins, FightSounds? sounds = null, FightCast? cast = null, float sharpness = 1)
    {
        _stage = stage;
        if (cast?.Boss is { } name)
        {
            _boss = new(Side.Foes, record.Blows.OfType<Began>().Single().Bout.Foes.Index().First(foe => foe.Item.Rank == Rank.Boss).Index);
            _bossBar = new(kit, name, stage.Heads);
        }
        Moments? moments = cast is null ? null : new(kit, stage, time, cast.Squad, _bossBar, record, shown => _bars!.Visible = shown, sharpness);
        Vitals = new(record);
        Missiles missiles = new(kit, [.. Vitals.All.Keys.Select(who => stage[who].Marks.Attack?.Flies).OfType<Sheet.Flies>(), new("bomb", null, null, null)], sharpness);
        stage.AddChild(missiles);
        _director = new(stage, record, madeOf, time, begins, missiles, moments);
        // First what happens counts, then it is shown.
        _director.Shows += Vitals.Take;
        stage.AddChild(_bars = new(kit, stage, _director, Vitals, record));
        if (_bossBar is not null) stage.AddChild(_bossBar);
        stage.AddChild(_numbers = new(kit, stage));
        _director.Shows += _numbers.Take;
        if (moments is not null) _director.Shows += moments.Take;
        if (sounds is null) return;
        if (moments is not null) sounds.Winning = Moments.WinningBlowOf(record);
        _director.Shows += sounds.Take;
    }

    /// <summary>At the moment it is seen, when it has been counted in <see cref="Vitals"/>.</summary>
    public event Action<Shown> Shows { add => _director.Shows += value; remove => _director.Shows -= value; }

    public Vitals Vitals { get; }
    public double Ends => _director.Ends;
    /// <summary>How fast its time goes now.</summary>
    public double Rate => _director.Rate;
    /// <summary>The bars and what flies up over them.</summary>
    public bool HasBars
    {
        set
        {
            (_bars.Visible, _numbers.Visible) = (value, value);
            HasBossBar = value;
        }
    }

    /// <summary>It is there from the moment he has appeared.</summary>
    public bool HasBossBar { set => _bossBar?.Visible = value; }

    private Color? ColourOf(Who who)
    {
        Lasting[] on = [.. Vitals.On(who, _director.Clock)];
        return on.Contains(Lasting.Strengthened) ? Stronger : on.Contains(Lasting.Weakened) ? Weaker : null;
    }

    /// <summary>What goes by itself between the blows. The blows come with the timeline.</summary>
    public void Pass(double seconds)
    {
        _bars.Pass(seconds);
        _numbers.Pass(seconds);
        foreach (Who who in Vitals.All.Keys) _stage[who].Surround.Colour = ColourOf(who);
        if (_bossBar is null) return;
        _bossBar.Stands = Vitals.All[_boss];
        _bossBar.Pass(seconds);
    }
}
