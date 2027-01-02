using Godot;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Envoys;

/// <summary>
/// The home of a faction in the place of the Embassy's room, with its envoy who greets us (points 3672, 3872): first the home shows, then they step in from
/// the right, then the bubble grows out of their mouth. A click finishes it at once.
/// </summary>
internal sealed partial class EnvoyScene : Control
{
    private const double HomeComes = .45, EnvoyComes = .6;
    private const float PictureWide = 2f / 3, Steps = .3f, WidestBubble = 440, LeastBubble = 200, Edge = 14, OfTheWay = 30;
    /// <summary>At least so much of their picture stands over the border: they come in from there (D-1103 point 4488).</summary>
    private const float OverTheBorder = .1f;
    private readonly KitTools _kit;
    private readonly Action<string, string> _speaks;
    private Control? _stands;
    private Tween? _comes;
    private (Key<Faction> Faction, Vector2 Size)? _shown;
    private (HostView Who, string? Says, string Kind)? _host;

    /// <param name="speaks">Their voice, and whether it is a warm or a cool greeting.</param>
    public EnvoyScene(KitTools kit, Action<string, string> speaks)
    {
        (_kit, _speaks, ClipContents, Visible) = (kit, speaks, true, false);
        Resized += () =>
        {
            if (_shown is not { } shown || Size.X <= 0) return;
            _comes?.Kill();
            _stands?.QueueFree();
            Stand(shown.Faction, default);
        };
    }

    /// <summary>What is said now. None: nothing, or not yet.</summary>
    internal SpeechBubble? Bubble { get; private set; }

    /// <summary>Whoever stands there already is left alone.</summary>
    /// <param name="greetings">One of them is said.</param>
    /// <param name="taken">What the bubble must not lie on.</param>
    public void Show(FactionView faction, Seq<string> greetings, Rect2 taken)
    {
        if (_shown?.Faction == faction.Key && _host?.Who == faction.Envoy) return;
        _host = (faction.Envoy, greetings.Count > 0 ? greetings[Random.Shared.Next(greetings.Count)] : null, faction.IsFriend ? "warm" : "cool");
        Visible = true;
        Control? before = _stands;
        Stand(faction.Key, taken);
        Play(before);
    }

    public void Leave()
    {
        _comes?.Kill();
        _stands?.QueueFree();
        (_stands, _shown, _host, Bubble, Visible) = (null, null, null, null, false);
    }

    /// <summary>Everything in its place, as it is in the end.</summary>
    private void Stand(Key<Faction> faction, Rect2 taken)
    {
        if (_host is not { } host) return;
        _shown = (faction, Size);
        _stands = new() { Size = Size, MouseFilter = MouseFilterEnum.Ignore };
        AddChild(_stands);
        _stands.AddChild(new PictureBox(_kit, FactionArt.Home(faction), fills: true) { Size = Size });
        float high = Size.Y * Part(host.Who.Height), wide = high * PictureWide;
        PictureBox envoy = new(_kit, "envoys/" + host.Who.Drawn) { Size = new(wide, high), Position = new(Math.Max(Size.X * (1 - Part(host.Who.Right)) - wide, Size.X - wide * (1 - OverTheBorder)), Size.Y * Part(host.Who.Top)) };
        _stands.AddChild(envoy);
        if (host.Says is not { } says) return;
        float[] mouth = _kit.Tables.Read<Dictionary<string, float[]>>(FactionArt.Mouths)[host.Who.Drawn];
        Vector2 speaks = envoy.Position + envoy.Size * new Vector2(mouth[0], mouth[1]) - new Vector2(OfTheWay, 0);
        _stands.AddChild(Bubble = new(says, BubbleSize.Middle, Math.Clamp(speaks.X - Pennants.Wide - SpeechBubble.Around(BubbleSize.Middle), LeastBubble, WidestBubble)));
        Bubble.StandBeside(speaks, FreeTop(Bubble.Size.Y, speaks.Y, taken));

        static float Part(Share share) => (float)share.Parts / Share.Whole;
    }

    /// <summary>Beside the mouth, or as near to it as the open pennant lets it.</summary>
    private float FreeTop(float high, float mouth, Rect2 taken)
    {
        float top = Math.Clamp(mouth - high / 2, Edge, Math.Max(Edge, Size.Y - high - Edge));
        if (taken.Size.Y <= 0 || top + high < taken.Position.Y || top > taken.End.Y) return top;
        float above = taken.Position.Y - Edge - high, below = taken.End.Y + Edge;
        return above >= Edge && mouth - above < below - mouth + high ? above : below;
    }

    private void Play(Control? before)
    {
        _comes?.Kill();
        (Control home, Control envoy) = (_stands!.GetChild<Control>(0), _stands.GetChild<Control>(1));
        Vector2 stands = envoy.Position;
        (home.Modulate, envoy.Modulate, envoy.Position) = (Colors.Transparent, Colors.Transparent, stands + new Vector2(Size.X * Steps, 0));
        _comes = CreateTween();
        _comes.TweenProperty(home, "modulate:a", 1f, HomeComes);
        _comes.TweenCallback(Callable.From(() => before?.QueueFree()));
        _comes.TweenProperty(envoy, "position", stands, EnvoyComes).SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.Out);
        _comes.Parallel().TweenProperty(envoy, "modulate:a", 1f, EnvoyComes / 2);
        if (Bubble is not { } bubble || _host is not { } host) return;
        bubble.Visible = false;
        _comes.TweenCallback(Callable.From(() =>
        {
            bubble.Visible = true;
            if (host.Who.Voice is { } voice) _speaks(voice, host.Kind);
        }));
        // It stays as long as the page of this faction does.
        double grown = SpeechBubble.Grows + SpeechBubble.WritesFor(bubble.Says);
        _comes.TweenMethod(Callable.From((double now) => bubble.Live(now)), 0.0, grown, grown);
    }

    /// <summary>Everything stands and is said at once.</summary>
    public void Finish()
    {
        const double Long = 60;
        if (_comes is { } comes && comes.IsValid() && comes.IsRunning()) comes.CustomStep(Long);
    }

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is not InputEventMouseButton { ButtonIndex: MouseButton.Left, Pressed: true }) return;
        Finish();
        AcceptEvent();
    }
}
