using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Board;

/// <summary>A round gauge for a chance: the needle swings to what it is now, and the number stands under it.</summary>
internal sealed partial class Gauge : Control
{
    public static readonly Vector2 Whole = new(150, 112);
    private const float Swings = .45f, Thick = 13, Round = 60;
    private readonly Words _says = new("…", TextSize.Strong, Weight.Heavy) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, Size = new(Whole.X, 32), Position = new(0, Whole.Y - 34) };
    private readonly bool _isGood;
    private float _stands;
    private float? _goes;

    /// <param name="isGood">Much of it is good.</param>
    public Gauge(KitTools kit, string icon, Line name, bool isGood)
    {
        _isGood = isGood;
        (Size, CustomMinimumSize, MouseFilter) = (Whole, Whole, MouseFilterEnum.Pass);
        AddChild(new Icon(kit, icon, null) { CustomMinimumSize = Vector2.Zero, Position = new(0, Whole.Y - 36), Size = new(34, 34) });
        AddChild(_says);
        MouseEntered += () => kit.Tips.Show(kit, new Tip(name), this);
        MouseExited += () => kit.Tips.Hide(this);
        TreeExiting += () => kit.Tips.Hide(this);
    }

    /// <param name="chance">None: it is still being worked out, and the last stands on, paler.</param>
    public void Show(Share? chance, bool isKnown)
    {
        _goes = chance is { } known ? (float)Rounding.Divide(known.Parts * 1000L, Share.Whole) / 1000 : null;
        _says.Text = chance is { } share ? NoticeCard.Percent(share) : "…";
        _says.Modulate = Colors.White with { A = isKnown ? 1 : .55f };
        QueueRedraw();
    }

    public override void _Process(double delta)
    {
        if (_goes is not { } to || Mathf.IsEqualApprox(_stands, to)) return;
        _stands = Mathf.MoveToward(_stands, to, Math.Max(.02f, Math.Abs(to - _stands)) * (float)(delta / Swings) * 3);
        QueueRedraw();
    }

    public override void _Draw()
    {
        Vector2 middle = new(Whole.X / 2, Round + 8);
        DrawArc(middle, Round, MathF.PI, MathF.Tau, 48, Colours.Ink, Thick + 6, true);
        const int Parts = 24;
        for (int part = 0; part < Parts; part++)
        {
            float along = (part + .5f) / Parts, good = _isGood ? along : 1 - along;
            Color colour = good < .5f ? Colours.Bad.Lerp(Colours.Lit, good * 2) : Colours.Lit.Lerp(Colours.Good.Lightened(.2f), good * 2 - 1);
            DrawArc(middle, Round, MathF.PI * (1 + (float)part / Parts), MathF.PI * (1 + (part + 1.06f) / Parts), 4, colour, Thick, true);
        }
        if (_goes is null) return;
        Vector2 way = Vector2.FromAngle(MathF.PI * (1 + _stands)), aside = way.Orthogonal() * 5;
        DrawColoredPolygon([middle + aside, middle + way * (Round + 2), middle - aside], Colours.OnDark);
        DrawCircle(middle, 8, Colours.OnDark, antialiased: true);
        DrawCircle(middle, 4.5f, Colours.Ink, antialiased: true);
    }
}
