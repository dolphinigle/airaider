using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A toggle on its building's page, in its six looks: switched at the left part, its strength stepped through at the right.</summary>
internal sealed partial class ToggleCell : Control
{
    public ToggleCell(KitTools kit, ToggleView toggle, GoodView? good, Vector2 size, Action<Command> does)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        bool isBought = toggle.State is not (ToggleState.ForSale or ToggleState.Locked);
        const float Steps = 78;
        bool hasSteps = isBought && toggle.State != ToggleState.Off;
        Main main = new(kit, toggle, good, new(size.X - (hasSteps ? Steps + 4 : 0), size.Y), () => { if (toggle.Does is { } turns) does(turns); });
        AddChild(main);
        if (!hasSteps) return;
        WordLess step = new(kit, Numbers.Percent(toggle.Now.Gives), new(Steps, size.Y), toggle.State == ToggleState.On, () => { if (toggle.Next?.Does is { } next) does(next); })
        {
            Position = new(size.X - Steps, 0),
            Tip = new(Line.Of("fort-page/inside/strength"), toggle.Next is null ? null : Line.Of("fort-page/inside/next-strength")),
        };
        if (toggle.Next is null) (step.FocusMode, step.MouseDefaultCursorShape) = (FocusModeEnum.None, CursorShape.Arrow);
        AddChild(step);
    }

    /// <summary>The good, whether it runs, and what it takes of what is there.</summary>
    private sealed partial class Main : Pressable
    {
        private const int SmallestNumber = 12;
        private readonly ToggleView _toggle;

        public Main(KitTools kit, ToggleView toggle, GoodView? good, Vector2 size, Action does) : base(kit, does)
        {
            (_toggle, CustomMinimumSize, Size) = (toggle, Vector2.Zero, size);
            Tip = new(toggle.Good.Name, toggle.State switch
            {
                ToggleState.On => Line.Of("fort-page/inside/toggle-on"),
                ToggleState.Off => Line.Of("fort-page/inside/toggle-off"),
                ToggleState.Out => Line.Of("fort-page/inside/toggle-out"),
                ToggleState.Resting => Line.Of("fort-page/toggles/rests"),
                ToggleState.Locked => Line.Of("fort/needs-tier", ("tier", Amount.Of(toggle.Tier))),
                _ => null,
            });
            if (toggle is { State: ToggleState.ForSale, Does: null }) WhyNot = [Lacks.Of(toggle.Price)];
            if (toggle.State == ToggleState.Locked) (FocusMode, MouseDefaultCursorShape) = (FocusModeEnum.None, CursorShape.Arrow);
            float side = size.Y - 16;
            Icon picture = new(kit, "goods/" + toggle.Good.Key, null) { CustomMinimumSize = Vector2.Zero, Position = new(7, 8), Size = new(side, side), IsGrey = toggle.State is ToggleState.Off or ToggleState.Locked };
            AddChild(picture);
            float left = side + 13, wide = size.X - left - 6;
            if (toggle.State == ToggleState.Locked)
            {
                AddChild(new TierBanner(toggle.Tier, 28) { Position = new(left + 4, 18) });
                AddChild(new Icon(kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero, Position = new(left + 42, 22), Size = new(36, 36) });
            }
            else if (toggle.State == ToggleState.ForSale)
            {
                VBoxContainer price = Build.Prices.Column(kit, toggle.Price, 26, TextSize.Plain);
                (price.Position, price.Size) = (new(left, 4), new(wide, size.Y - 8));
                AddChild(price);
            }
            else
            {
                Color ink = toggle.State == ToggleState.Out ? Colours.Bad : toggle.State == ToggleState.On ? Colours.Ink : Colours.Faint;
                AddChild(new Words(Numbers.Rounded(good?.Stock ?? Amount.Zero), TextSize.Strong, Weight.Heavy) { Ink = ink, GivesWay = true, Least = SmallestNumber, Position = new(left, 8), Size = new(wide, 36) });
                AddChild(new Words(toggle.State == ToggleState.Off ? kit.Book.Say(Line.Of("fort-page/inside/off")) : Numbers.Change(-toggle.Now.Takes), TextSize.Small, Weight.Bold) { Ink = ink, GivesWay = true, Position = new(left, 42), Size = new(wide, 28) });
            }
        }

        protected override string PressSound => "toggle";

        public override void _Draw() => Ground(this, new(Vector2.Zero, Size), _toggle.State switch
        {
            ToggleState.On => (Colours.Card, Colours.Good),
            ToggleState.Out => (Colours.Card, Colours.Bad),
            ToggleState.Locked => (Colors.Transparent, Colours.Faint with { A = .5f }),
            _ => (Colours.Card with { A = .6f }, Colours.Faint),
        }, State is PressState.Under or PressState.Pressed && _toggle.State != ToggleState.Locked, isDashed: _toggle.State is ToggleState.ForSale or ToggleState.Locked, () => DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-5)));
    }

    private sealed partial class WordLess : Pressable
    {
        private readonly bool _runs;

        public WordLess(KitTools kit, string says, Vector2 size, bool runs, Action does) : base(kit, does)
        {
            (_runs, CustomMinimumSize, Size) = (runs, Vector2.Zero, size);
            AddChild(new Words(says, TextSize.Plain, Weight.Heavy) { Ink = runs ? Colours.Card : Colours.Ink, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(3, 0), Size = size - new Vector2(6, 0) });
        }

        public override void _Draw() => Ground(this, new(Vector2.Zero, Size), _runs ? (Colours.Good, Colours.Good) : (Colours.Sunk, Colours.Faint), State is PressState.Under or PressState.Pressed, isDashed: false, () => DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-5)));
    }

    private static void Ground(CanvasItem on, Rect2 box, (Color Ground, Color Rim) look, bool isUnder, bool isDashed, Action focus)
    {
        Color ground = isUnder ? look.Ground.Lightened(.12f) with { A = 1 } : look.Ground;
        if (isDashed) Framed.Stitched(on, box, ground, look.Rim);
        else Framed.Card(on, box, ground, look.Rim);
        focus();
    }
}

/// <summary>"Short of planks and iron."</summary>
internal static class Lacks
{
    public static Line Of(Seq<PriceView> price) => Line.Of("stock/short-of", ("what", price.Where(one => one.IsShort).Select(one => one.Name).Aggregate((one, next) => Line.Of("stock/and-also", ("first", one), ("next", next)))));
}
