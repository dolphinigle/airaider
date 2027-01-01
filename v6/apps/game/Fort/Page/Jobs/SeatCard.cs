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
    private const float Edge = 4, Strip = 30, Round = 7;
    private readonly StyleBoxFlat? _paper;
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
        _paper = new() { BgColor = Colours.Card, BorderColor = Colours.Rarity(Math.Clamp((who.Star.Halves + 1) / 2, 1, 5)), AntiAliasing = true };
        _paper.SetBorderWidthAll((int)Edge);
        _paper.SetCornerRadiusAll((int)Round);
        if (seat.IsAway) Material = Colours.Locked;
        Put(new PictureBox(kit, $"people/{who.Look}/face-1", fills: true), new(Edge, Edge, Whole.X - 2 * Edge, Whole.Y - Edge - Strip));
        if (seat.IsAway) Put(new Icon(kit, Signs.Is + "on-a-quest", null), new(22, Whole.Y - Strip - 2, 32, 30));
        else if (seat.Level is { } level) Put(new Words(Numbers.Rounded(level), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center }, new(Edge, Whole.Y - Strip, Whole.X - 2 * Edge, Strip - Edge));
    }

    public SeatView View { get; }

    public override void _Draw()
    {
        if (_paper is not null)
        {
            DrawStyleBox(_paper, new(Vector2.Zero, Whole));
            return;
        }
        Rect2 box = new Rect2(Vector2.Zero, Whole).Grow(-2);
        DrawRect(box, _isOnPaper ? Colours.Card : Colours.Shade);
        Color plus = _isOnPaper ? Colours.Faint : Colours.OnDark;
        Vector2[] corners = [box.Position, new(box.End.X, box.Position.Y), box.End, new(box.Position.X, box.End.Y)];
        for (int side = 0; side < corners.Length; side++) DrawDashedLine(corners[side], corners[(side + 1) % corners.Length], _isOnPaper ? Colours.Focus : Colours.Lit, 3.5f, 9);
        if (View.IsBed) return;
        Vector2 middle = Whole / 2;
        DrawLine(middle - new Vector2(13, 0), middle + new Vector2(13, 0), plus, 4.5f);
        DrawLine(middle - new Vector2(0, 13), middle + new Vector2(0, 13), plus, 4.5f);
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size, part.UseParentMaterial, part.MouseFilter) = (where.Position, where.Size, View.IsAway, MouseFilterEnum.Ignore);
        AddChild(part);
    }
}
