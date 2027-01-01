using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;

namespace Misfits.Game.Fortune.Stays;

/// <summary>A filter that says how many it would leave.</summary>
internal sealed partial class CountFilter : Pressable
{
    private const float High = 46, Edge = 8, Gap = 4;
    private readonly bool _isOn;

    /// <param name="parts">What stands on it from the left, each with its size.</param>
    /// <param name="many">None: it can't say so.</param>
    public CountFilter(KitTools kit, IEnumerable<(Control Part, Vector2 Size)> parts, int? many, bool isOn, Action does) : base(kit, does)
    {
        _isOn = isOn;
        float x = Edge;
        foreach ((Control part, Vector2 size) in many is { } count ? parts.Append(Count(count)) : parts)
        {
            (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, new(x, (High - size.Y) / 2), size);
            AddChild(part);
            x += size.X + Gap;
        }
        CustomMinimumSize = new(x - Gap + Edge, High);
        if (many == 0) Modulate = Colors.White with { A = .45f };
    }

    protected override string PressSound => "toggle";

    public static (Control, Vector2) Word(string says) => (new Words(says, TextSize.Plain, Weight.Heavy), new(Words.WidthOf(says, TextSize.Plain, Weight.Heavy) + 2, High));
    public static (Control, Vector2) Star() => (new StarRow(Core.Star.Of(1)), new(26, 26));
    public static (Control, Vector2) Sign(KitTools kit, string sign) => (new Icon(kit, sign, null), new(36, 36));

    public override void _Draw()
    {
        Color ground = State switch { PressState.Under => Colours.Under.Ground, PressState.Pressed => Colours.Pressed.Ground, _ => Colours.Rest.Ground };
        Framed.Card(this, new(Vector2.Zero, Size), _isOn ? Colours.Picked.Lerp(Colours.Card, .35f) : ground, _isOn ? Colours.Ink : Colours.Ink.Lerp(Colours.Card, .45f));
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    private static (Control, Vector2) Count(int many) => (new Words($"{many}", TextSize.Plain, Weight.Bold) { Ink = Colours.Faint }, new(Words.WidthOf($"{many}", TextSize.Plain, Weight.Bold) + 2, High));
}
