namespace Misfits.Game.Battle;

/// <summary>What happens when, by a clock of its own: it can stand still, run faster or jump to the end, and everything still happens, in order and once.</summary>
internal sealed class Timeline
{
    private readonly PriorityQueue<Action, (double When, int Number)> _coming = new();
    private readonly List<(double From, double For, Action<float> Each)> _going = [];
    private readonly List<(double From, double Until)> _steps = [];
    private int _number;

    public double Now { get; private set; }
    public bool IsOver => _coming.Count == 0 && _going.Count == 0;

    public void At(double when, Action what) => _coming.Enqueue(what, (when, _number++));

    /// <param name="each">Gets how far it is, 0 to 1. The last time it gets 1, however large the steps are.</param>
    public void Over(double when, double seconds, Action<float> each) => At(when, () =>
    {
        each(0);
        _going.Add((when, Math.Max(seconds, .001), each));
    });

    /// <summary>Something the player takes in, from then until then. Whoever doesn't let it run by itself ends it with a press.</summary>
    public void Step(double from, double until) => _steps.Add((from, until));

    /// <summary>When what is to be taken in now, or next, is over. None: nothing more is.</summary>
    public double? StepEnds => _steps.Count == 0 ? null : _steps.Min(step => step.Until);

    /// <summary>The player has taken it in: on to its end. Nothing happens while nothing is to be taken in, as in the middle of a fight.</summary>
    public bool EndStep()
    {
        if (_steps.Count == 0) return false;
        (double from, double until) = _steps.MinBy(step => step.Until);
        if (Now < from) return false;
        _steps.Remove((from, until));
        Pass(Math.Max(0, until - Now));
        return true;
    }

    public void Pass(double seconds)
    {
        double until = Now + seconds;
        while (_coming.TryPeek(out _, out (double When, int Number) next) && next.When <= until)
        {
            Now = Math.Max(Now, next.When);
            Go();
            _coming.Dequeue()();
        }
        Now = until;
        Go();
        _steps.RemoveAll(step => step.Until < Now);
    }

    private void Go()
    {
        foreach ((double from, double length, Action<float> each) one in _going.ToArray())
        {
            float share = (float)Math.Min(1, (Now - one.from) / one.length);
            one.each(share);
            if (share >= 1) _going.Remove(one);
        }
    }
}
