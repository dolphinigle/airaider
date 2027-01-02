using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People.Items;
using Misfits.Views;

namespace Misfits.Game.People.Relics;

/// <summary>The relic in hand as a large card: its picture, its name and story, what it does, and what can be done with it.</summary>
/// <param name="does">Takes it off.</param>
/// <param name="uses">Takes an orb to it.</param>
internal sealed partial class RelicSheet(KitTools kit, Action<Command> does, Action<ItemView> uses, Action<RelicSheetView> sells) : Control
{
    private const float Edge = 26, Picture = 292, EffectHigh = 58, ButtonHigh = 58, StoryHigh = 120;
    private RelicSheetView? _of;

    public void Show(RelicSheetView of)
    {
        if (of == _of) return;
        _of = of;
        foreach (Node old in GetChildren()) old.QueueFree();
        RelicCardView card = of.Card;
        float wide = Size.X - 2 * Edge, y = 20;
        Put(new PictureBox(kit, "relics/" + card.Thing), new((Size.X - Picture) / 2, y, Picture, Picture));
        y += Picture + 6;
        Put(new Words(kit, card.Name, TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true, Least = 20 }, new(Edge, y, wide, 50));
        y += 50;
        Put(new Words(kit, of.Kind, TextSize.Plain, Weight.Bold) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = Colours.Faint }, new(Edge, y, wide, 30));
        y += 34;
        Put(new StarRow(card.Star) { IsCentred = true }, new(Edge, y, wide, 34));
        y += 42;
        Words story = new(kit, of.Story, TextSize.Plain) { Align = HorizontalAlignment.Center, Wraps = true };
        float high = Math.Max(StoryHigh, story.HighAt(wide));
        Put(story, new(Edge, y, wide, high));
        y += high + 8;
        foreach (EffectView effect in card.Effects)
        {
            Put(new EffectRow(kit, effect), new(Edge, y, wide, EffectHigh - 6));
            y += EffectHigh;
        }
        for (int i = 0; i < of.FreePlaces; i++, y += EffectHigh) Put(new EffectRow(kit, null), new(Edge, y, wide, EffectHigh - 6));

        float half = (wide - 12) / 2, foot = Size.Y - 20 - ButtonHigh;
        Put(Orb(of.Reroll, Line.Of("relics-page/reroll"), "prizes-and-items/reroll-orb"), new(Edge, foot - ButtonHigh - 10, half, ButtonHigh));
        Put(Orb(of.Exalt, Line.Of("relics-page/exalt"), "prizes-and-items/exalt-orb"), new(Edge + half + 12, foot - ButtonHigh - 10, half, ButtonHigh));
        Put(new WordButton(kit, Line.Of("relics-page/take-off"), () => does(of.TakesOff!)) { WhyNot = of.TakesOff is null ? [Line.Of("relics/nobody-has-it")] : [] }, new(Edge, foot, half, ButtonHigh));
        Put(new WordButton(kit, Line.Of("inventory/sell"), () => sells(of), price: ("company-numbers/gold", of.Price)), new(Edge + half + 12, foot, half, ButtonHigh));
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_of is null) return;
        Color rarity = Colours.Rarity(_of.Card.Star.Whole);
        ItemLook.Frame(this, new(Vector2.Zero, Size), Colours.Card.Lerp(rarity, .12f), ItemLook.RarityOf(_of.Card.Star));
    }

    private WordButton Orb(OrbView orb, Line says, string sign) => new(kit, says, () => uses(orb.Item!), icon: sign, price: ("menus-and-layers/items", Amount.Of(orb.HowMany))) { WhyNot = orb.WhyNot is { } why ? [why] : [] };

    private void Put(Control part, Rect2 where)
    {
        AddChild(part);
        (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, where.Position, where.Size);
    }

    /// <summary>One thing it does, or a free place for another.</summary>
    private sealed partial class EffectRow : Control
    {
        private readonly bool _isThere;

        public EffectRow(KitTools kit, EffectView? of)
        {
            (_isThere, MouseFilter) = (of is not null, MouseFilterEnum.Ignore);
            if (of is null)
            {
                Words free = new(kit, Line.Of("relics-page/free-place"), TextSize.Small, Weight.Bold) { Align = HorizontalAlignment.Center, Ink = Colours.Faint };
                free.SetAnchorsPreset(LayoutPreset.FullRect);
                AddChild(free);
                return;
            }
            Put(new Icon(kit, RelicSigns.Of(of.What), null), new(10, 5, 42, 42));
            Put(new Words(RelicSigns.Says(of.Plus, of.Share), TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(62, 0, 92, 52));
            Put(new Words(kit, of.Name, TextSize.Strong, Weight.Bold) { GivesWay = true }, new(158, 0, 226, 52));
            Put(new StarRow(of.Star), new(390, 14, 120, 24));
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            if (_isThere) Framed.Card(this, box, Colours.Card, Colours.Low);
            else Dashed.Draw(this, box, Colours.Low);
        }

        private void Put(Control part, Rect2 where)
        {
            AddChild(part);
            (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, where.Position, where.Size);
        }
    }
}
