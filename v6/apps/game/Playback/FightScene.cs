using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Views;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

/// <summary>A room in which they fight.</summary>
internal sealed partial class FightScene : StopScene
{
    private readonly FightOnStage _fight;
    private readonly BattleRecord? _record;
    private readonly double _begins;

    /// <param name="won">The last foe of the quest has fallen.</param>
    public FightScene(PlayTools tools, FightStop stop, Action won) : base(tools, stop, [.. stop.Foes.Select(foe => $"enemies/{foe.Drawn.Name}")])
    {
        FightSounds? sounds = tools.Heard is { } heard ? new(heard, Stage, Sounding(tools, stop)) : null;
        (_record, _begins) = (stop.Record, At);
        Time.At(_begins, () => sounds?.Open());
        _fight = new(tools.Kit, Stage, stop.Record, [.. stop.Foes.Select(foe => foe.Struck)], Time, At, sounds);
        At = _fight.Ends;
        if (stop is { IsLast: true, Record.Outcome: Outcome.Won }) Time.At(At, won);
        if (stop.Gold > Amount.Zero && Places.Where(CanMove).ToArray() is [var first, ..])
            Gain(first, new(tools.Kit, "company-numbers/gold", Numbers.Change(stop.Gold)), "gold-few");
        GoOn();
    }

    public override bool IsFighting => Time.Now >= _begins && Time.Now < _fight.Ends;

    public override void Pass(double seconds)
    {
        base.Pass(seconds);
        _fight.Pass(seconds);
    }

    public override bool SkipFight()
    {
        if (Time.Now >= _fight.Ends) return false;
        Tools.Heard?.IsSkipping = true;
        Pass(_fight.Ends - Time.Now);
        Tools.Heard?.IsSkipping = false;
        return true;
    }

    // Whoever is struck down stays down until they go on. What they say before is laid down before there is a fight.
    protected override bool CanMove(int place) => _record?.Squad[place].IsDown != true;

    private static Dictionary<Who, FighterHeard> Sounding(PlayTools tools, FightStop stop) =>
        tools.Show.Squad.AsEnumerable().Index().Select(goer => (new Who(Side.Squad, goer.Index), new FighterHeard(goer.Item.Attack) { Voice = goer.Item.Voice?.Name }))
            .Concat(stop.Foes.AsEnumerable().Index().Select(foe => (new Who(Side.Foes, foe.Index), new FighterHeard(foe.Item.Attack) { Struck = foe.Item.Struck, Under = foe.Item.Under, Cry = foe.Item.Cry, IsBoss = foe.Item.Rank == Rank.Boss })))
            .ToDictionary(one => one.Item1, one => one.Item2);
}
