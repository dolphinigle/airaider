using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>What is drawn on a round button of a watched quest.</summary>
internal enum PaceSign { Word, Auto, Pause, SkipBattle, SkipQuest, Log }

/// <summary>A round dark button with a bronze rim over a painted scene, which burns while what it stands for is so (picture midquest-1).</summary>
internal sealed partial class PaceButton : Pressable
{
    public const float Small = 58, Large = 70;
    private static readonly Color Ember = new("#ff9a33");
    private readonly PaceSign _sign;
    private readonly string _word;
    private readonly Ornament _rest, _lit;

    /// <param name="name">What it says under the pointer; of a speed and of Auto it stands on the button too.</param>
    public PaceButton(KitTools kit, PaceSign sign, Line name, Action does) : base(kit, does)
    {
        (_sign, _word, Tip) = (sign, kit.Book.Say(name), new Tip(name));
        float wide = sign is PaceSign.Auto or PaceSign.Log ? Large : Small;
        (Size, CustomMinimumSize) = (new(wide, wide), new(wide, wide));
        AddChild(_rest = new(kit, "round") { Size = Size, ShowBehindParent = true });
        AddChild(_lit = new(kit, "round-lit") { Size = Size, ShowBehindParent = true, Visible = false });
        if (sign == PaceSign.Log) AddChild(new Icon(kit, "buttons/quest-log", null) { CustomMinimumSize = Vector2.Zero, Position = new(15, 15), Size = new(wide - 30, wide - 30), Material = Colours.Edged });
    }

    /// <summary>Just so it is being played now.</summary>
    public bool IsLit
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            (_lit.Visible, _rest.Visible) = (value, !value);
            QueueRedraw();
        }
    }

    public override void _Draw()
    {
        Vector2 middle = Size / 2;
        float round = Size.X / 2 - 3;
        Color ink = State == PressState.Impossible ? Colours.OnDark with { A = .35f } : Colours.OnDark;
        if (IsLit) for (int ring = 4; ring > 0; ring--) DrawArc(middle, round + ring * 2.5f, 0, MathF.Tau, 48, Ember with { A = .13f }, 5, antialiased: true);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
        switch (_sign)
        {
            case PaceSign.Word: Write(_word, TextSize.Plain, middle.Y); break;
            case PaceSign.Auto:
                DrawArc(middle - new Vector2(0, 6), 19, MathF.PI * 1.05f, MathF.PI * 1.9f, 24, ink, 3.5f, antialiased: true);
                Play(middle + new Vector2(1, -7), 9);
                Write(_word, TextSize.Small, Size.Y - 17);
                break;
            case PaceSign.Pause:
                DrawRect(new(middle + new Vector2(-9, -10), new(6, 20)), ink);
                DrawRect(new(middle + new Vector2(3, -10), new(6, 20)), ink);
                break;
            case PaceSign.SkipBattle:
                Play(middle + new Vector2(-7, 0), 10);
                Play(middle + new Vector2(8, 0), 10);
                break;
            case PaceSign.SkipQuest:
                Play(middle + new Vector2(-11, 0), 9);
                Play(middle + new Vector2(2, 0), 9);
                DrawRect(new(middle + new Vector2(11, -10), new(4, 20)), ink);
                break;
        }

        void Play(Vector2 at, float half) => DrawColoredPolygon([at + new Vector2(-half * .7f, -half), at + new Vector2(half * .9f, 0), at + new Vector2(-half * .7f, half)], ink);

        void Write(string text, TextSize size, float down)
        {
            Font font = Type.Of(Weight.Heavy);
            Vector2 at = new(0, down + font.GetAscent((int)size) / 2 - 3);
            DrawStringOutline(font, at, text, HorizontalAlignment.Center, Size.X, (int)size, 6, Colours.Ink);
            DrawString(font, at, text, HorizontalAlignment.Center, Size.X, (int)size, ink);
        }
    }

    protected override void Changed()
    {
        _rest.Modulate = _lit.Modulate = State switch { PressState.Under => new(1.3f, 1.3f, 1.3f), PressState.Pressed => new(.72f, .72f, .72f), _ => Colors.White };
        QueueRedraw();
    }
}
