using Godot;
using Misfits.Game.Battle;

namespace Misfits.Game.Paper;

/// <summary>
/// A newspaper is put on the table and opened (D-1103 point 4608, sample B): folded across, with its upper half in sight, it is dropped a little turned, lies for a moment, and the
/// lower half swings down from behind while the whole moves up to its place. What lies in this is drawn as one picture until it is open, and by itself from then on.
/// </summary>
internal sealed partial class Unfolding : Control
{
    /// <summary>In seconds: it comes in, lies, and is opened; the crease goes a little later.</summary>
    private const double Lands = .17, Rests = .06, Opens = .43, Fades = Opens * 1.6, Seen = Lands * .4;
    private const float Around = .6f, FromSide = .06f, FromBelow = .26f, Smaller = .82f, TurnedFrom = 7, TurnedTo = -1.2f, Give = 5, GivesAt = .8f;
    private static readonly Shader Folds = GD.Load<Shader>("res://Paper/unfolding.gdshader");
    private readonly ShaderMaterial _look = new() { Shader = Folds };
    private readonly Timeline _time = new();

    public Unfolding()
    {
        MouseFilter = MouseFilterEnum.Ignore;
        SetProcess(false);
    }

    /// <summary>From the beginning, with what lies in it now.</summary>
    /// <param name="stands">After so many seconds it stands still. None: it opens.</param>
    public void Begin(double? stands = null)
    {
        float margin = Size.Y * Around * GetViewportTransform().Scale.Y;
        RenderingServer.CanvasItemSetCanvasGroupMode(GetCanvasItem(), RenderingServer.CanvasGroupMode.Transparent, clearMargin: 0, fitEmpty: true, fitMargin: margin);
        Material = _look;
        _time.Over(0, Lands, share => Lie(Curves.Lands(share)));
        _time.Over(0, Seen, share => _look.SetShaderParameter("seen", share));
        _time.Over(Lands + Rests, Opens, Open);
        _time.Over(Lands + Rests, Fades, share => _look.SetShaderParameter("crease", share < .6f ? 0 : share < .8f ? (share - .6f) / .2f : (1 - share) / .2f));
        _time.At(Lands + Rests + Fades, Done);
        Open(0);
        Pass(stands ?? 0);
        SetProcess(stands is null);
    }

    public override void _Process(double delta) => Pass(delta);

    internal void Pass(double seconds)
    {
        Transform2D whole = GetViewportTransform() * GetGlobalTransform();
        _look.SetShaderParameter("fold", whole * (Size / 2));
        _look.SetShaderParameter("half_size", Size / 2 * whole.Scale);
        _time.Pass(seconds);
    }

    private void Lie(float way) => Place(new(FromSide * (1 - way), .25f + FromBelow * (1 - way)), Mathf.Lerp(Smaller, 1, way), Mathf.Lerp(TurnedFrom, TurnedTo, way));

    private void Open(float share)
    {
        float way = Mathf.SmoothStep(0, 1, share);
        if (share > 0) Place(new(0, .25f * (1 - way)), 1, TurnedTo * (1 - way));
        float turned = share < GivesAt ? Mathf.Lerp(-180, Give, Mathf.SmoothStep(0, 1, share / GivesAt)) : Mathf.Lerp(Give, 0, Mathf.SmoothStep(0, 1, (share - GivesAt) / (1 - GivesAt)));
        _look.SetShaderParameter("turned", Mathf.DegToRad(turned));
        _look.SetShaderParameter("shade", share < .4f ? Mathf.Lerp(.1f, .5f, share / .4f) : .5f * (1 - share) / .6f);
    }

    /// <param name="off">Shares of its width and height.</param>
    private void Place(Vector2 off, float scale, float turned)
    {
        _look.SetShaderParameter("off", off);
        _look.SetShaderParameter("scale", scale);
        _look.SetShaderParameter("leans", Mathf.DegToRad(turned));
    }

    private void Done()
    {
        RenderingServer.CanvasItemSetCanvasGroupMode(GetCanvasItem(), RenderingServer.CanvasGroupMode.Disabled);
        Material = null;
        SetProcess(false);
    }
}
