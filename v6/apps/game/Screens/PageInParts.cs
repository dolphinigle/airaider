using System.Diagnostics;
using Godot;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Screens;

/// <summary>
/// A page that takes longer than a frame to make. It is made part by part, as many in a frame as fit, and is seen once it is whole: until then what it was
/// opened from stays in sight, and nothing jerks. Its parts are laid out and drawn meanwhile, each in a frame of its own, only see-through.
/// </summary>
internal abstract partial class PageInParts : Control, IOpenPage
{
    /// <summary>Of a frame's 16.7 ms; the rest belongs to what moves meanwhile.</summary>
    private const double Most = 4;

    private IEnumerator<Action>? _parts;
    private FortPageView? _fort, _begunWith;
    private bool _isOpen;
    private Forecast? _coming;

    /// <summary>What was just put in is laid out and drawn before anything else is done.</summary>
    public static readonly Action Draws = () => { };

    protected PageInParts() => (Modulate, MouseBehaviorRecursive) = (Colors.Transparent, MouseBehaviorRecursiveEnum.Disabled);

    /// <summary>Everything on it stands.</summary>
    public bool IsWhole { get; private set; }

    /// <summary>What has to be done until it can be seen, each a few milliseconds at most. The last ones fill it as <see cref="Fill"/> does.</summary>
    protected abstract IEnumerable<Action> Parts(Func<FortPageView> fort);

    protected abstract void Fill(FortPageView fort, Forecast? coming);

    public void Show(FortPageView fort, Forecast? coming)
    {
        (_fort, _coming) = (fort, coming);
        if (IsWhole) Fill(fort, coming);
    }

    public virtual bool StepBack() => false;

    /// <summary>All that is left at once, for who can't wait: the gallery.</summary>
    public void MakeNow()
    {
        while (!IsWhole) Go(double.PositiveInfinity);
    }

    public override void _Process(double delta)
    {
        // The frame in which it opens has enough to do.
        if (!IsWhole && _fort is not null && _isOpen) Go(Most);
        _isOpen = true;
    }

    private void Go(double most)
    {
        long began = Stopwatch.GetTimestamp();
        if (_parts is null) (_parts, _begunWith) = (Parts(() => _fort!).GetEnumerator(), _fort);
        while (Stopwatch.GetElapsedTime(began).TotalMilliseconds < most)
        {
            if (!_parts.MoveNext())
            {
                _parts.Dispose();
                (IsWhole, Modulate, MouseBehaviorRecursive) = (true, Colors.White, MouseBehaviorRecursiveEnum.Inherited);
                // Something may have changed while it was made.
                if (_fort != _begunWith) Fill(_fort!, _coming);
                return;
            }
            if (_parts.Current == Draws && !double.IsInfinity(most)) return;
            _parts.Current();
        }
    }
}
