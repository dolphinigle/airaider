using Godot;
using Misfits.Game.Fort;

namespace Misfits.Game.People;

/// <summary>What is seen of somebody at a moment.</summary>
/// <param name="Bend">None: as it was drawn.</param>
/// <param name="Share">How far it is bent.</param>
/// <param name="Stepping">How far the body dips and the free foot is lifted, in points of the maths, and how far they lean.</param>
internal readonly record struct Seen(string Pose, Bend? Bend, float Share, Vector3 Stepping);

/// <summary>
/// Moves somebody from picture to picture: each bends towards the next, they change places where the movement is fastest, and the new one settles. Whoever
/// uses it only says what they do now. It draws nothing (<see cref="Bending"/> does).
/// </summary>
/// <param name="poses">The drawings of this person.</param>
/// <param name="feet">Where a drawing stands, in the points of its box: two that belong together stand so that nobody jumps.</param>
internal sealed class Mover(Func<string, Pose> poses, Func<string, Vector2> feet)
{
    /// <summary>The second step.</summary>
    public const string WalkB = "walk-b";
    private const string Work = "work", Worked = "work-b", WindUp = "windup", Blow = "attack", Walk = "walk", Lies = "defeated";
    // A step: how high the free foot goes, how the body rises and dips, how far they lean.
    private const float FootHigh = 26, Rises = -10, Dips = 5, Lean = .02f, LegsOpen = 1.5f;
    /// <summary>What comes upon somebody: there is no way to it.</summary>
    private static readonly HashSet<string> AtOnce = ["hurt", "surprised"];

    private sealed record Going(string From, string To, Func<float, float> Way, float Seconds);

    private readonly Dictionary<(string, string), Bend> _bends = [];
    private readonly Dictionary<(string, bool), Bend> _steps = [];
    private Going? _going;
    private float _gone;
    private string _seen = "";

    /// <summary>Another drawing is seen: the moment of a blow.</summary>
    public event Action<string>? Changed;

    /// <summary>What they do, whichever drawing of it is seen.</summary>
    public string Pose { get; private set; } = "";
    public Seen Now { get; private set; }
    /// <summary>How fast they work: nobody works in step with others.</summary>
    public float Pace { get; set; } = 1;
    /// <summary>Their work is done in blows, or to and fro. Asked once they begin.</summary>
    public required Func<bool> StrikesAtWork { get; init; }

    /// <param name="begins">How far into their work they are as they begin, 0 to 1.</param>
    public void Take(string pose, float begins = 0)
    {
        string before = Now.Pose ?? "";
        Pose = pose;
        _gone = 0;
        if (pose != Work && (before == "" || pose == Lies)) _going = null;
        else if (pose == Work)
        {
            _going = AtWork();
            _gone = begins * _going.Seconds;
        }
        else if (AtOnce.Contains(pose)) _going = new(before, pose, Strokes.OfJolt, Strokes.Settles);
        else if (pose == WindUp) _going = new(before, pose, Strokes.OfWindUp, Strokes.WindsUp);
        else if (pose == Blow) _going = new(WindUp, pose, Strokes.OfStrike, Strokes.Strikes + Strokes.Settles);
        else _going = before == pose ? null : new(before, pose, Strokes.OfChange, Strokes.Changes);
        See();
    }

    /// <param name="steps">How many steps they have gone.</param>
    public void Step(float steps)
    {
        Pose = Walk;
        _going = null;
        int number = (int)MathF.Floor(steps);
        float through = steps - number;
        bool isFirst = through < .5f;
        string seen = isFirst == (number % 2 == 0) ? Walk : WalkB;
        if (!_steps.TryGetValue((seen, !isFirst), out Bend? closing)) closing = _steps[(seen, !isFirst)] = Bend.Closing(poses(seen), isFrontFree: !isFirst);
        float arc = MathF.Sin(MathF.PI * through), lands = (through - .1f) / .09f;
        Show(new(seen, closing, LegsOpen * (isFirst ? through : 1 - through), new(Rises * arc + Dips * MathF.Exp(-lands * lands), FootHigh * arc, Lean)));
    }

    public void Pass(float seconds)
    {
        if (_going is null) return;
        _gone += seconds * (Pose == Work ? Pace : 1);
        float length = _going.Seconds;
        if (_gone >= length)
        {
            if (Pose == Work) _gone %= length;
            else if (_going.To == WindUp) (_going, _gone) = (new(WindUp, Blow, Strokes.OfCoil, float.PositiveInfinity), _gone - length);
            else _going = null;
        }
        See();
    }

    /// <summary>As they work at their own pace: when the other drawing is seen first, and how long it is until it is seen again.</summary>
    public (float First, float Round) Works => StrikesAtWork() ? (Strokes.Bites, Strokes.Blow) : (Strokes.Turned, Strokes.Slow);

    private Going AtWork() => StrikesAtWork() ? new(Work, Worked, Strokes.OfBlow, Strokes.Blow) : new(Work, Worked, Strokes.OfSlow, Strokes.Slow);

    private void See()
    {
        if (_going is not { } going) Show(new(Pose, null, 0, default));
        else
        {
            float share = going.Way(_gone);
            (string seen, string other, float far) = share < .5f ? (going.From, going.To, share) : (going.To, going.From, 1 - share);
            Bend bend = BendOf(seen, other);
            Show(new(seen, bend, far * bend.Most, default));
        }
    }

    private void Show(Seen now)
    {
        Now = now;
        if (_seen == (_seen = now.Pose)) return;
        Changed?.Invoke(now.Pose);
    }

    private Bend BendOf(string seen, string other) => _bends.TryGetValue((seen, other), out Bend? known) ? known : _bends[(seen, other)] = Bend.Towards(poses(seen), poses(other), feet(seen) - feet(other));
}
