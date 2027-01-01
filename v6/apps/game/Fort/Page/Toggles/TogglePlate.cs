using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Stock;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page.Toggles;

/// <summary>A toggle on the floor of its room in one of its six looks (points 2869, 2870): the picture switches it, the strength under it takes the next one. It is made large and drawn as small as its room is.</summary>
internal sealed partial class TogglePlate : Control
{
    public static readonly Vector2 Whole = new(92, 116);
    private const float Edge = 4, Strip = 34, Picture = 70;
    private readonly StyleBoxFlat? _paper;

    public TogglePlate(KitTools kit, ToggleView toggle)
    {
        (View, MouseFilter, CustomMinimumSize, Size, TextureFilter) = (toggle, MouseFilterEnum.Ignore, Whole, Whole, TextureFilterEnum.LinearWithMipmaps);
        bool isThere = toggle.State is not (ToggleState.ForSale or ToggleState.Locked);
        if (isThere)
        {
            _paper = new()
            {
                BgColor = toggle.State switch { ToggleState.On => Colours.Card, ToggleState.Resting => Colours.Paper, ToggleState.Out => Colours.Card, _ => Colours.Sunk },
                BorderColor = toggle.State switch { ToggleState.On => Colours.Good, ToggleState.Out => Colours.Bad, _ => Colours.Iron },
                AntiAliasing = true,
            };
            _paper.SetBorderWidthAll((int)(toggle.State == ToggleState.Off ? Edge - 1 : Edge + 1));
            _paper.SetCornerRadiusAll(9);
        }
        Icon good = Put(kit, "goods/" + toggle.Good.Key, new((Whole.X - Picture) / 2, 7, Picture, Picture));
        if (toggle.State == ToggleState.Off) good.Material = Colours.Locked;
        if (!isThere) good.Modulate = Colors.White with { A = toggle.State == ToggleState.Locked ? .45f : .8f };
        Rect2 strip = new(Edge, Whole.Y - Strip, Whole.X - 2 * Edge, Strip - Edge);
        switch (toggle.State)
        {
            case ToggleState.Locked:
                Put(kit, "states-of-things-and-buildings/locked", new((Whole.X - 44) / 2, 20, 44, 44));
                Say(TierBanner.Numerals[toggle.Tier - 1], strip, Colours.OnDark);
                break;
            case ToggleState.ForSale:
                PriceView? gold = toggle.Price.FirstOrDefault(price => price.What == Holdings.Gold);
                string price = gold is null ? "" : Numbers.Rounded(gold.HowMuch);
                float wide = Words.WidthOf(price, TextSize.Strong, Weight.Heavy), left = (Whole.X - 26 - wide) / 2;
                Put(kit, "company-numbers/gold", new(left - 1, strip.Position.Y + 2, 26, 26));
                Say(price, new(left + 26, strip.Position.Y, wide, strip.Size.Y), gold?.IsShort == true ? Colours.BadOnDark : Colours.OnDark);
                break;
            default:
                Say(Numbers.Percent(toggle.Now.Gives), strip, toggle.State switch { ToggleState.On => Colours.Good, ToggleState.Out => Colours.Bad, _ => Colours.Faint });
                break;
        }
    }

    public ToggleView View { get; }

    /// <summary>A press there takes the next strength, if there is another.</summary>
    /// <param name="at">On the plate as it is drawn now.</param>
    public bool IsStrength(Vector2 at) => View.Next is not null && at.Y / Scale.Y > Whole.Y - Strip;

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Whole);
        if (_paper is null)
        {
            box = box.Grow(-2);
            DrawRect(box, Colours.Shade);
            Vector2[] corners = [box.Position, new(box.End.X, box.Position.Y), box.End, new(box.Position.X, box.End.Y)];
            for (int side = 0; side < corners.Length; side++) DrawDashedLine(corners[side], corners[(side + 1) % corners.Length], View.State == ToggleState.ForSale ? Colours.Lit : Colours.Iron, 3.5f, 9);
            return;
        }
        DrawStyleBox(_paper, box);
        if (View.State == ToggleState.Out)
        {
            // Red stripes behind the good that has run out.
            Rect2 inner = box.Grow(-Edge - 1);
            for (float along = -inner.Size.Y; along < inner.Size.X; along += 22)
            {
                Vector2 from = new(inner.Position.X + Math.Max(0, along), inner.Position.Y + Math.Max(0, -along)), to = new(inner.Position.X + Math.Min(inner.Size.X, along + inner.Size.Y), inner.Position.Y + Math.Min(inner.Size.Y, inner.Size.X - along));
                DrawLine(from, to, Colours.Bad with { A = .28f }, 7, true);
            }
        }
        if (View.Next is not null) DrawLine(new(12, Whole.Y - Strip + 1), new(Whole.X - 12, Whole.Y - Strip + 1), Colours.Ink with { A = .25f }, 2);
        if (View.State == ToggleState.Resting) DrawString(Type.Of(Weight.Heavy), new(Whole.X - 36, 28), "Zz", fontSize: 24, modulate: Colours.Ink);
    }

    private Icon Put(KitTools kit, string key, Rect2 where)
    {
        Icon icon = new(kit, key, null) { CustomMinimumSize = Vector2.Zero, Position = where.Position, Size = where.Size };
        AddChild(icon);
        return icon;
    }

    private void Say(string text, Rect2 where, Color ink) => AddChild(new Words(text, TextSize.Strong, Weight.Heavy) { Ink = ink, Align = HorizontalAlignment.Center, Position = where.Position, Size = where.Size });
}
