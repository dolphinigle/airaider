using Godot;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>How likely they win from here on: a ring that fills, green, or amber under half.</summary>
internal sealed partial class WinRing : Control
{
    private const float Round = 66, Thick = 15, Swings = .8f;
    private static readonly Color Green = new("#6fc22c"), Amber = new("#f2a422"), Empty = new("#3b2b23");
    private readonly string _win;
    private float _shown = -1;

    public WinRing(KitTools kit) => (_win, MouseFilter, Size) = (kit.Book.Say(Line.Of("playback/win")), MouseFilterEnum.Ignore, new(2 * Round + Thick, 2 * Round + Thick));

    /// <summary>None: nobody knows yet.</summary>
    public Share? Chance { private get; set { field = value; QueueRedraw(); } }

    public override void _Process(double delta)
    {
        if (Chance is not { } chance) return;
        float to = (float)chance.Parts / Share.Whole;
        if (_shown < 0) _shown = to;
        else if (Mathf.IsEqualApprox(_shown, to)) return;
        else _shown = Mathf.MoveToward(_shown, to, (float)delta / Swings);
        QueueRedraw();
    }

    public override void _Draw()
    {
        Vector2 middle = Size / 2;
        float share = Math.Max(0, _shown);
        DrawCircle(middle, Round + Thick / 2 + 3, Colours.Ink, antialiased: true);
        DrawCircle(middle, Round - Thick / 2, new("#1d161b"), antialiased: true);
        DrawArc(middle, Round, 0, MathF.Tau, 72, Empty, Thick, antialiased: true);
        if (share > 0) DrawArc(middle, Round, -MathF.PI / 2, -MathF.PI / 2 + MathF.Tau * share, 72, share < .5f ? Amber : Green, Thick, antialiased: true);
        Write(_win, TextSize.Plain, -14);
        Write(Chance is null ? "…" : NoticeCard.Percent(new((int)(Share.Whole * share))), TextSize.Heading, 24);

        void Write(string text, TextSize size, float down) => DrawString(Type.Of(Weight.Heavy), new(0, middle.Y + down), text, HorizontalAlignment.Center, Size.X, (int)size, Colours.OnDark);
    }
}
