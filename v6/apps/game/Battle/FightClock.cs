using Misfits.Fight;

namespace Misfits.Game.Battle;

/// <summary>
/// How late it is in the fight while it is shown. Blows that came together in the fight are seen one after the other, so its clock runs, waits and hurries.
/// </summary>
internal sealed class FightClock
{
    private readonly List<(double Shown, double Seconds)> _marks = [(0, 0)];
    private int _at;

    /// <summary>A blow that came then is seen now. They are told in order.</summary>
    public void Mark(double shown, Time then) => _marks.Add((Math.Max(shown, _marks[^1].Shown), Math.Max(then.Milliseconds / 1000.0, _marks[^1].Seconds)));

    /// <param name="shown">Never less than the last time.</param>
    public double At(double shown)
    {
        while (_at < _marks.Count - 1 && _marks[_at + 1].Shown <= shown) _at++;
        if (_at == _marks.Count - 1) return _marks[_at].Seconds;
        ((double from, double was), (double to, double will)) = (_marks[_at], _marks[_at + 1]);
        return was + (will - was) * (shown - from) / (to - from);
    }
}

/// <summary>How near everybody's next attack is, for the gold bar (D-1103 points 787, 4151). Full means that they strike now.</summary>
internal sealed class Charges(BattleRecord record)
{
    private readonly Dictionary<Who, double[]> _acts = record.Blows.OfType<Acted>().GroupBy(act => act.By).ToDictionary(acts => acts.Key, acts => acts.Select(act => act.At.Milliseconds / 1000.0).ToArray());
    private readonly Bout _bout = record.Blows.OfType<Began>().Single().Bout;

    /// <param name="seconds">How late it is in the fight.</param>
    public float Of(Who who, double seconds)
    {
        double[] acts = _acts.GetValueOrDefault(who, []);
        int next = Array.FindIndex(acts, at => at > seconds), before = (next < 0 ? acts.Length : next) - 1;
        double each = (who.Side == Side.Squad ? _bout.Squad[who.Number].Cooldown : _bout.Foes[who.Number].Cooldown).Milliseconds / 1000.0;
        // Somebody may be pushed back or hurried on between two attacks; the bar just fills slower or faster.
        double left = next >= 0 ? (acts[next] - seconds) / (before >= 0 ? acts[next] - acts[before] : each) : 1 - (seconds - (before >= 0 ? acts[before] : 0)) / each;
        return (float)Math.Clamp(1 - left, 0, 1);
    }
}
