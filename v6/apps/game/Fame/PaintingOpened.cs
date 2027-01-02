using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fame;

/// <summary>A painting of the wall seen from near, with the week it was painted in. The arrows lead to the one before and the one after; any other press puts it back.</summary>
internal sealed partial class PaintingOpened : Pressable
{
    private const float Wide = 1390, Down = 20, Arrow = 84, Edge = 50;
    private readonly Paintings _paintings;
    private readonly TierOnWall[] _all;
    private readonly FramedPainting _painting;
    private readonly SignButton _before, _after;
    private NamePlate? _plate;
    private int _at;

    /// <param name="all">Those that are painted, the lowest first.</param>
    public PaintingOpened(KitTools kit, Paintings paintings, TierOnWall[] all, int at, Action closes) : base(kit, closes)
    {
        (_paintings, _all, _at) = (paintings, all, at);
        _painting = new(kit) { Size = new(Wide, Wide / FramedPainting.Ratio) };
        _painting.Cloth.Visible = false;
        AddChild(_painting);
        AddChild(_before = new(kit, "arrow", Line.Of("prestige/before"), () => Step(-1), Arrow));
        AddChild(_after = new(kit, "arrow", Line.Of("prestige/after"), () => Step(1), Arrow) { IsMirrored = true });
        Resized += Lay;
    }

    public override void _Ready()
    {
        Step(0);
        GrabFocus();
    }

    public override void _GuiInput(InputEvent happened)
    {
        base._GuiInput(happened);
        int step = happened.IsActionPressed("ui_left", allowEcho: true) ? -1 : happened.IsActionPressed("ui_right", allowEcho: true) ? 1 : 0;
        if (step == 0) return;
        Step(step);
        AcceptEvent();
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Behind);

    private void Step(int by)
    {
        _at = Math.Clamp(_at + by, 0, _all.Length - 1);
        TierOnWall tier = _all[_at];
        _painting.Painted = _paintings.Of(tier.Key);
        _plate?.QueueFree();
        AddChild(_plate = new(Kit, tier.Name, Line.Of("prestige/in-week", ("week", Amount.Of(tier.Week ?? 0))), isReached: true));
        (_before.Visible, _after.Visible) = (_at > 0, _at < _all.Length - 1);
        Lay();
    }

    private void Lay()
    {
        _painting.Position = (Size - _painting.Size) / 2 + new Vector2(0, -Down);
        if (_plate is not null) _plate.Position = new((Size.X - _plate.Size.X) / 2, _painting.Position.Y + _painting.Size.Y - Down);
        float middle = _painting.Position.Y + (_painting.Size.Y - Arrow) / 2;
        (_before.Position, _before.Size) = (new(Edge, middle), new(Arrow, Arrow));
        (_after.Position, _after.Size) = (new(Size.X - Arrow - Edge, middle), new(Arrow, Arrow));
    }
}
