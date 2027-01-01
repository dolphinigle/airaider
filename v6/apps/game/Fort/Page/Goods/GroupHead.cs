using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Goods;

/// <summary>The heading of a building's or a tier's goods, with what the week brings all of them. Pressed, it opens or closes.</summary>
internal sealed partial class GroupHead : Pressable
{
    private const float Arrow = 20;
    private readonly bool _isClosed;

    public GroupHead(KitTools kit, GoodsGroup group, bool isClosed, Action does) : base(kit, does)
    {
        (_isClosed, CustomMinimumSize) = (isClosed, Vector2.Zero);
        Tip = new(isClosed ? Line.Of("fort-page/goods/open") : Line.Of("fort-page/goods/close"));
        Line name = group.Maker?.Name ?? Line.Of("fort-page/goods/tier", ("tier", Amount.Of(group.Tier ?? 1)));
        bool isLocked = group.Maker is { Stands: false };
        Control sign = group.Maker is { } maker ? new Icon(kit, Signs.Of(maker.Building), null) { IsGrey = isLocked } : new TierBanner(group.Tier ?? 1, 24);
        if (sign is Icon) sign.CustomMinimumSize = Vector2.Zero;
        AddChild(sign);
        if (sign is Icon) sign.Size = new(40, 40);
        sign.Position = new(Arrow + 8, sign is Icon ? -1 : 0);
        Words words = new(kit, name, TextSize.Plain, Weight.Heavy) { GivesWay = true, Ink = isLocked ? Colours.Faint : Colours.Ink, CustomMinimumSize = Vector2.Zero };
        AddChild(words);
        string change = group.Maker is { Stands: true } made ? made.Change == Amount.Zero ? Numbers.Rounded(Amount.Zero) : Numbers.Change(made.Change) : "";
        Words number = new(change, TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Right, Ink = group.Maker is { } all && all.Change > Amount.Zero ? Colours.Good : group.Maker is { } less && less.Change < Amount.Zero ? Colours.Bad : Colours.Ink };
        AddChild(number);
        Resized += () =>
        {
            float wide = Words.WidthOf(change, TextSize.Plain, Weight.Heavy) + 6;
            (number.Position, number.Size) = (new(Size.X - wide, 2), new(wide - 2, 34));
            (words.Position, words.Size) = (new(Arrow + 54, 2), new(Size.X - Arrow - 54 - wide - 6, 34));
        };
    }

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colours.PickedCard);
        Vector2 middle = new(Arrow / 2 + 1, 19);
        Vector2[] arrow = _isClosed ? [middle + new Vector2(-4, -7), middle + new Vector2(4, 0), middle + new Vector2(-4, 7)] : [middle + new Vector2(-7, -4), middle + new Vector2(0, 4), middle + new Vector2(7, -4)];
        DrawPolyline(arrow, Colours.Faint, 3, true);
        DrawRect(new(0, Size.Y - 2, Size.X, 2), Colours.Low with { A = .8f });
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-2));
    }
}

/// <summary>A good in trouble in a group that is closed: only its picture with the mark.</summary>
internal sealed partial class TroubledSign : Pressable
{
    private readonly GoodCardView _card;

    public TroubledSign(KitTools kit, GoodCardView card, Action does) : base(kit, does)
    {
        (_card, CustomMinimumSize, Size) = (card, Vector2.Zero, new(GoodsFit.SignSize, GoodsFit.SignSize));
        Tip = GoodsRow.TipOf(card.Good);
        AddChild(new Icon(kit, "goods/" + card.Good.Good, null) { CustomMinimumSize = Vector2.Zero, Position = new(5, 5), Size = Size - new Vector2(10, 10), ShowBehindParent = false });
        AddChild(new Mark(card.Good.IsOut));
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card);
        DrawRect(new Rect2(Vector2.Zero, Size).Grow(-1.5f), Colours.Tier(_card.Tier), false, 3);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    private sealed partial class Mark : Control
    {
        private readonly bool _isOut;

        public Mark(bool isOut) => (_isOut, MouseFilter) = (isOut, MouseFilterEnum.Ignore);

        public override void _Draw()
        {
            if (_isOut) OnPaper.Out(this, new(6, 5));
            else OnPaper.Short(this, new(6, 5));
        }
    }
}
