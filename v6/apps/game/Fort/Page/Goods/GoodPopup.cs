using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Goods;

/// <summary>A good's popup (E-0731, E-0742): its week as one sum, all it can be used for, and the chain it stands in. Any good pressed in it opens in its turn.</summary>
internal static partial class GoodPopup
{
    private const int Wide = 1748, Inner = 1580;
    // What the head, the gaps and the edges take of the screen's height.
    private const float Screen = 1064, Around = 320, LeastChain = 190, MostChain = 400;

    /// <param name="asks">What is known of a good now.</param>
    public static ThingPopup Open(KitTools kit, OpenThings open, Func<Key<Good>, GoodPopupView> asks, Key<Good> good)
    {
        ThingPopup? popup = null;
        return popup = ThingPopup.Open(kit, open, Of(good));

        PopupOf Of(Key<Good> one)
        {
            GoodPopupView view = asks(one);
            GoodView shown = view.Card.Good;
            return new("buildings/" + view.Maker, shown.Name, null)
            {
                Wide = Wide,
                Tier = view.Card.Tier,
                Flavor = view.Flavor,
                Picture = () => new FramedGood(kit, one, view.Card.Tier),
                Beside = view.Card.IsLocked ? null : () => InStock(kit, shown.Stock),
                Cards = () => Cards(view),
            };
        }

        IEnumerable<Control> Cards(GoodPopupView view)
        {
            GoodFacts facts = new(kit, view, Inner, Turn);
            yield return facts;
            if (view.Chain.From.Count + view.Chain.Into.Count == 0) yield break;
            yield return new ChainDrawing(kit, view.Chain, RoomFor(facts.CustomMinimumSize.Y), Turn);
        }

        void Turn(Key<Good> to) => popup!.Show(Of(to));
    }

    /// <summary>How high it is, to see that every good's fits on the screen.</summary>
    internal static float HighOf(KitTools kit, GoodPopupView view)
    {
        GoodFacts facts = new(kit, view, Inner, _ => { });
        float high = facts.CustomMinimumSize.Y;
        facts.Free();
        return Around + high + new ChainPlan(view.Chain, RoomFor(high)).High;
    }

    private static Vector2 RoomFor(float facts) => new(Inner, Math.Clamp(Screen - Around - facts, LeastChain, MostChain));

    private static VBoxContainer InStock(KitTools kit, Amount stock)
    {
        VBoxContainer both = new() { SizeFlagsVertical = Control.SizeFlags.ShrinkCenter };
        both.AddThemeConstantOverride("separation", 0);
        both.AddChild(new Words(Numbers.Rounded(stock), TextSize.Key, Weight.Heavy) { Align = HorizontalAlignment.Center });
        both.AddChild(new Words(kit, Line.Of("fort-page/goods/in-stock"), TextSize.Plain) { Align = HorizontalAlignment.Center });
        return both;
    }

    private sealed partial class FramedGood : Control
    {
        private readonly int _tier;

        public FramedGood(KitTools kit, Key<Good> good, int tier)
        {
            _tier = tier;
            SizeFlagsVertical = SizeFlags.ShrinkCenter;
            Icon icon = new(kit, "goods/" + good, null) { CustomMinimumSize = Vector2.Zero };
            AddChild(icon);
            Resized += () => (icon.Position, icon.Size) = (new(10, 10), Size - new Vector2(20, 20));
        }

        public override void _Draw()
        {
            DrawRect(new(Vector2.Zero, Size), Colours.Card);
            DrawRect(new Rect2(Vector2.Zero, Size).Grow(-2.5f), Colours.Tier(_tier), false, 5);
        }
    }
}
