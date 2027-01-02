using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fame;

/// <summary>A painting of the wall seen from near, with the week it was painted in. Any press puts it back.</summary>
internal sealed partial class PaintingOpened : Pressable
{
    private const float Wide = 1390, Down = 20;
    private readonly FramedPainting _painting;
    private readonly NamePlate _plate;

    public PaintingOpened(KitTools kit, TierOnWall tier, Texture2D? painted, Action closes) : base(kit, closes)
    {
        _painting = new(kit) { Size = new(Wide, Wide / FramedPainting.Ratio), Painted = painted };
        _painting.Cloth.Visible = false;
        _plate = new(kit, tier.Name, Line.Of("prestige/in-week", ("week", Amount.Of(tier.Week ?? 0))), isReached: true);
        AddChild(_painting);
        AddChild(_plate);
        Resized += Lay;
    }

    public override void _Ready() => Lay();

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Behind);

    private void Lay()
    {
        _painting.Position = (Size - _painting.Size) / 2 + new Vector2(0, -Down);
        _plate.Position = new((Size.X - _plate.Size.X) / 2, _painting.Position.Y + _painting.Size.Y - Down);
    }
}
