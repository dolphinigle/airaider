using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A relic on a card in the look of its rarity: its picture, stars, and, if somebody wears it, their face. What it does stands under the pointer.</summary>
internal sealed partial class RelicPiece : Pressable
{
    public static readonly Vector2 Whole = new(118, 150);
    private const float StarHigh = 24;
    private readonly RelicCardView _relic;

    public RelicPiece(KitTools kit, RelicCardView relic, Action does) : base(kit, does)
    {
        (_relic, CustomMinimumSize, Size, TextureFilter) = (relic, Whole, Whole, TextureFilterEnum.LinearWithMipmaps);
        Tip = new(relic.Name, relic.Holder is { } wears ? Line.Of("fort-page/inside/worn-by", ("who", wears.Name)) : Line.Of("fort-page/inside/worth", ("gold", relic.Value)))
        {
            Rows = relic.Effects.Select(effect => new TipRow(Line.Of("fort-page/inside/effect", ("effect", effect.Name), ("stars", new Amount(effect.Star.Halves * 50))))).ToSeq(),
        };
        if (relic.WhyNot is { } why) WhyNot = [why];
        float picture = Whole.Y - StarHigh - 14;
        AddChild(new PictureBox(kit, "relics/" + relic.Thing) { Position = new(7, 7), Size = new(Whole.X - 14, picture) });
        if (relic.Holder is { } holder) AddChild(new PictureBox(kit, $"people/{holder.Look}/face-1", fills: true) { Position = new(Whole.X - 54, picture - 42), Size = new(48, 48) });
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        DrawRect(box, State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card);
        DrawRect(box.Grow(-2), Colours.Rarity(Math.Clamp((_relic.Star.Halves + 1) / 2, 1, 5)), false, 4);
        float size = Math.Min(StarHigh, (Whole.X - 16) / Stars.Wide(_relic.Star, 1));
        Stars.Draw(this, new((Whole.X - Stars.Wide(_relic.Star, size)) / 2, Whole.Y - StarHigh - 7), size, _relic.Star);
        DrawFocus(box.Grow(-5));
    }
}
