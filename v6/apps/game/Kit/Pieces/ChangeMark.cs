using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>How a number changes this week: a green arrow up or a red one down, and by how much. Nothing where it stays as it is.</summary>
public sealed partial class ChangeMark : Control
{
    private const float ArrowShare = .62f, Gap = 2;
    private readonly Words _by;
    private Amount _change;

    public ChangeMark(TextSize size)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(_by = new("", size, Weight.Heavy) { GivesWay = true, Least = 11 });
        Resized += Place;
    }

    /// <summary>In the middle of its place. Otherwise at its left.</summary>
    public bool IsCentred { get; init; }

    public Amount Change
    {
        get => _change;
        set
        {
            _change = value;
            bool isShown = Numbers.Rounded(value) is not ("0" or "");
            (_by.Text, _by.Ink) = (isShown ? Numbers.Rounded(value < Amount.Zero ? -value : value) : "", value < Amount.Zero ? Colours.Bad : Colours.Good);
            Place();
        }
    }

    private float Arrow => (float)_by.Letters * ArrowShare;

    private float Left => IsCentred ? Math.Max(0, (Size.X - Arrow - Gap - Words.WidthOf(_by.Text, _by.Letters, Weight.Heavy)) / 2) : 0;

    private void Place()
    {
        (_by.Position, _by.Size) = (new(Left + Arrow + Gap, 0), new(Math.Max(0, Size.X - Left - Arrow - Gap), Size.Y));
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_by.Text == "") return;
        Drawn.Of(_change < Amount.Zero ? "down" : "up").Stamp(this, new(Left, (Size.Y - Arrow) / 2, Arrow, Arrow), _by.Ink);
    }
}
