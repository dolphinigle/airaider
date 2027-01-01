using Misfits.Fight;
using Misfits.Game.Kit;

namespace Misfits.Game.Battle;

/// <summary>A whole fight on a stage: the blows, the bars over everybody, the numbers that fly up, and what is heard.</summary>
internal sealed class FightOnStage
{
    private readonly Director _director;
    private readonly Bars _bars;
    private readonly HitNumbers _numbers;

    /// <param name="madeOf">What each foe is made of.</param>
    /// <param name="begins">When on this timeline.</param>
    public FightOnStage(KitTools kit, BattleStage stage, BattleRecord record, IReadOnlyList<string> madeOf, Timeline time, double begins, FightSounds? sounds = null)
    {
        _director = new(stage, record, madeOf, time, begins);
        Vitals = new(record);
        // First what happens counts, then it is shown.
        _director.Shows += Vitals.Take;
        stage.AddChild(_bars = new(kit, stage, _director, Vitals, record));
        stage.AddChild(_numbers = new(kit, stage));
        _director.Shows += _numbers.Take;
        if (sounds is not null) _director.Shows += sounds.Take;
    }

    public Vitals Vitals { get; }
    public double Ends => _director.Ends;

    /// <summary>What goes by itself between the blows. The blows come with the timeline.</summary>
    public void Pass(double seconds)
    {
        _bars.Pass(seconds);
        _numbers.Pass(seconds);
    }
}
