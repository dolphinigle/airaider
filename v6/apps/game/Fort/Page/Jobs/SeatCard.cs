using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Jobs;

/// <summary>A place at a building: a small card of whoever has it, or a dashed one that is free. It is made large and drawn as small as its room is.</summary>
internal sealed partial class SeatCard : Control
{
    public static readonly Vector2 Whole = new(76, 104);
    private const float Edge = 4, Strip = 30;
    private readonly Color? _rim;
    private readonly bool _isOnPaper;

    /// <param name="isOnPaper">Otherwise it lies on the floor of a room.</param>
    public SeatCard(KitTools kit, SeatView seat, bool isOnPaper = false)
    {
        _isOnPaper = isOnPaper;
        (View, MouseFilter, CustomMinimumSize, Size, TextureFilter) = (seat, MouseFilterEnum.Ignore, Whole, Whole, TextureFilterEnum.LinearWithMipmaps);
        if (seat.Who is not { } who)
        {
            if (seat.IsBed) Put(new Icon(kit, "states-of-things-and-buildings/patient-s-place", null), new(14, 24, 48, 48));
            return;
        }
        _rim = Colours.Rarity(Math.Clamp((who.Star.Halves + 1) / 2, 1, 5));
        if (seat.IsAway) Material = Colours.Locked;
        this.Meets(kit, who.Unit);
        Put(new FaceBox(kit, who.Unit, who.Look), new(Edge, Edge, Whole.X - 2 * Edge, Whole.Y - Edge - Strip));
        if (seat.IsAway) Put(new Icon(kit, Signs.Is + "on-a-quest", null), new(22, Whole.Y - Strip - 2, 32, 30));
        if (who.Stamp is { } stamp) AddChild(Stamps.Over(kit, stamp, new(0, Edge, Whole.X, Whole.Y - Edge - Strip)));
        if (!seat.IsAway && seat.Level is { } level) Put(new Words(Numbers.Rounded(level), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center }, new(Edge, Whole.Y - Strip, Whole.X - 2 * Edge, Strip - Edge));
    }

    public SeatView View { get; }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Whole);
        if (_rim is { } rarity)
        {
            Drawn.Of("seat-card").Print(this, box, new(Colours.Card, rarity, default));
            return;
        }
        Framed.Stitched(this, box, _isOnPaper ? Colours.Card : Colours.Shade, _isOnPaper ? Colours.Focus : Colours.Lit);
        if (!View.IsBed) Drawn.Of("plus").Stamp(this, new(Whole / 2 - new Vector2(18, 18), 36, 36), _isOnPaper ? Colours.Faint : Colours.OnDark);
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size, part.UseParentMaterial, part.MouseFilter) = (where.Position, where.Size, View.IsAway, MouseFilterEnum.Ignore);
        AddChild(part);
    }
}
