using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Journal;

/// <summary>The picture as large as the screen lets it be. The arrows go to the next one of the page; any other press puts it back.</summary>
internal sealed partial class SeenLarge : Pressable
{
    private const float Around = 70, Arrow = 84;
    private readonly PictureBox _picture;
    private readonly Words _name = new("", TextSize.Heading, Weight.Heavy) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center };
    private readonly SignButton _before, _after;
    private readonly Action<int> _steps;

    /// <param name="steps">One on, or one back.</param>
    public SeenLarge(KitTools kit, Action<int> steps, Action closes) : base(kit, closes)
    {
        _steps = steps;
        AddChild(_picture = new(kit, "journal/book"));
        AddChild(_name);
        AddChild(_before = new(kit, "arrow", Line.Of("journal/before"), () => steps(-1), Arrow));
        AddChild(_after = new(kit, "arrow", Line.Of("journal/after"), () => steps(1), Arrow) { IsMirrored = true });
        Resized += Lay;
    }

    public void Show(string picture, string name) => (_picture.Key, _name.Text) = (picture, name);

    public override void _Ready()
    {
        Lay();
        GrabFocus();
    }

    public override void _GuiInput(InputEvent happened)
    {
        base._GuiInput(happened);
        int step = happened.IsActionPressed("ui_left", allowEcho: true) ? -1 : happened.IsActionPressed("ui_right", allowEcho: true) ? 1 : 0;
        if (step == 0) return;
        _steps(step);
        AcceptEvent();
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Dark);

    private void Lay()
    {
        (_picture.Position, _picture.Size) = (new(Arrow + 2 * 30, 20), Size - new Vector2(2 * (Arrow + 2 * 30), 20 + Around));
        (_name.Position, _name.Size) = (new(0, Size.Y - Around + 8), new(Size.X, 50));
        _before.Position = new(30, (Size.Y - Arrow) / 2);
        _after.Position = new(Size.X - Arrow - 30, (Size.Y - Arrow) / 2);
        _before.Size = _after.Size = new(Arrow, Arrow);
    }
}
