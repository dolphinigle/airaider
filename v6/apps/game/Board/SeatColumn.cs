using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>Everything about one place of the squad: who has it, what they hit with and take, the checks they try, and what they carry.</summary>
internal sealed partial class SeatColumn : Control
{
    public static readonly Vector2 Whole = new(262, 316);
    private const float Edge = 12, Face = 120, ItemHigh = 72, FaceHigh = 134;
    private readonly KitTools _kit;
    private readonly Action<int> _items;
    private readonly ItemHand _hand;
    private SquadSeat? _seat;

    /// <param name="items">Opens what they could carry, by their place.</param>
    public SeatColumn(KitTools kit, ItemHand hand, Action<int> items) => (_kit, _hand, _items, Size, CustomMinimumSize, MouseFilter) = (kit, hand, items, Whole, Whole, MouseFilterEnum.Pass);

    public SquadSeat? Seat => _seat;
    /// <summary>Somebody is held over it, or an item that they could take is held anywhere.</summary>
    public bool IsAsked { get; set { if (field == value) return; field = value; QueueRedraw(); } }

    public void Show(SquadSeat seat, Func<Key<Units.Skill>, Line> nameOf)
    {
        if (seat.Equals(_seat)) return;
        _seat = seat;
        foreach (Node old in GetChildren()) old.QueueFree();
        QueueRedraw();
        _hand.Binds(this, item: null, from: null, onto: seat.Place);
        AddChild(new Ornament(_kit, "seat-paper") { Size = Whole, Modulate = seat.Who is null ? new(.86f, .84f, .8f) : Colors.White });
        AddChild(new SeatNumber(_kit, seat.Place, 42) { Position = new(-4, -6), ZIndex = 1 });
        if (seat.Who is not { } who)
        {
            AddChild(new Words(_kit, Line.Of("board/free-seat"), TextSize.Plain) { Ink = Colours.Faint, Align = HorizontalAlignment.Center, Wraps = true, Position = new(24, Whole.Y / 2 + 24), Size = new(Whole.X - 48, 70) });
            return;
        }
        AddChild(new RarityFace(_kit, who.Look.Name, who.Star, new(Face, FaceHigh)) { Position = new(Edge, Edge) });
        float left = Edge + Face + 10, wide = Whole.X - left - Edge;
        AddChild(new Words(who.Name, TextSize.Strong, Weight.Heavy) { GivesWay = true, Position = new(left, Edge - 2), Size = new(wide, 34) });
        // All of it: nobody is hurt as they set out.
        NailedPlate hp = new(Colours.Good) { Position = new(left, Edge + 38), Size = new(wide, 34) };
        hp.AddChild(new Icon(_kit, "company-numbers/hp", Line.Of("board/hp")) { CustomMinimumSize = Vector2.Zero, Position = new(6, 4), Size = new(26, 26) });
        hp.AddChild(new Words(Numbers.Rounded(who.Hp), TextSize.Plain, Weight.Heavy) { Ink = Colours.Card, GivesWay = true, Position = new(36, 1), Size = new(wide - 42, 32) });
        AddChild(hp);
        Number("damage-types/" + who.Element, Line.Of("board/damage"), Numbers.Rounded(who.Damage), Edge + 84, who.Match switch { Fight.Match.Weak => true, Fight.Match.Resisted => false, _ => null }, new Topic.OfDamage(who.Element));
        Checks(who, nameOf);
        ItemChoice? carries = seat.Items.FirstOrDefault(item => item.Item == who.Item);
        ItemBox box = new(_kit, carries, seat.Who is not null && seat.Items.Count == 0, () => _items(seat.Place)) { Position = new(Edge, Whole.Y - ItemHigh - Edge), Size = new(Whole.X - 2 * Edge, ItemHigh) };
        _hand.Binds(box, who.Item, seat.Place, onto: seat.Place);
        AddChild(box);

        void Number(string icon, Line name, string says, float top, bool? match, Topic? thing)
        {
            Icon sign = new(_kit, icon, name) { CustomMinimumSize = Vector2.Zero, Position = new(left, top), Size = new(32, 32) };
            AddChild(thing is null ? sign : sign.Asking(_kit, thing, onLeft: true));
            AddChild(new Words(says, TextSize.Strong, Weight.Heavy) { GivesWay = true, Position = new(left + 36, top - 1), Size = new(wide - 54, 34) });
            if (match is { } isGood) AddChild(new UpOrDown(isGood) { Position = new(Whole.X - Edge - 20, top + 9), Size = new(17, 15) });
        }
    }

    public override void _Draw()
    {
        // A glow behind the paper.
        if (!IsAsked) return;
        StyleBoxFlat glow = new() { BgColor = Colours.Picked, AntiAliasing = true };
        glow.SetCornerRadiusAll(12);
        DrawStyleBox(glow, new Rect2(Vector2.Zero, Whole).Grow(6));
    }

    /// <summary>Each with how likely they pass.</summary>
    private void Checks(SquadMember who, Func<Key<Units.Skill>, Line> nameOf)
    {
        const float Each = 79;
        foreach ((int number, CheckOfSeat check) in who.Checks.Take(6).Index())
        {
            Vector2 at = new(Edge + number % 3 * Each, Edge + FaceHigh + 6 + number / 3 * 36);
            AddChild(new Icon(_kit, Signs.Of(check.Skill), Line.Of("board/check", ("skill", nameOf(check.Skill)), ("level", check.Level))) { CustomMinimumSize = Vector2.Zero, Position = at, Size = new(32, 32) });
            AddChild(new Words(NoticeCard.Percent(check.Chance), TextSize.Small, Weight.Heavy) { GivesWay = true, Position = at + new Vector2(34, 2), Size = new(Each - 37, 28) });
        }
    }
}

/// <summary>The number of a place in the squad, on its badge.</summary>
internal sealed partial class SeatNumber : Ornament
{
    public SeatNumber(KitTools kit, int place, float side) : base(kit, "seat-number")
    {
        Size = new(side, side);
        AddChild(new Words($"{place}", side > 36 ? TextSize.Strong : TextSize.Plain, Weight.Heavy) { Ink = Colours.Gilt, Align = HorizontalAlignment.Center, Size = Size });
    }
}

/// <summary>What somebody carries, or an empty box for it. A press shows what there is.</summary>
internal sealed partial class ItemBox : Pressable
{
    private readonly ItemChoice? _item;

    /// <param name="isLocked">There is nothing they could carry yet (D-1103 point 4682).</param>
    public ItemBox(KitTools kit, ItemChoice? item, bool isLocked, Action opens) : base(kit, opens)
    {
        _item = item;
        Line says = item?.Name ?? (isLocked ? Line.Of("board/item-locked") : Line.Of("board/no-item"));
        if (isLocked) WhyNot = [says];
        if (item is not null) AddChild(new Icon(kit, "battle-items/" + item.Item, null) { CustomMinimumSize = Vector2.Zero, Position = new(7, 7), Size = new(60, 60) });
        AddChild(new Words(kit, says, TextSize.Plain, item is null ? Weight.Plain : Weight.Bold) { Ink = item is null ? Colours.Faint : Colours.Ink, Wraps = true, Position = new(item is null ? 20 : 74, 8), Size = new(item is null ? 198 : 156, 58) });
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        bool isUnder = State is PressState.Under or PressState.Pressed;
        if (_item is null) Framed.Stitched(this, box, isUnder ? Colours.PickedCard : Colours.Sunk, Colours.Faint);
        else Framed.Card(this, box, isUnder ? Colours.PickedCard : Colours.Paper, Colours.Picked);
        DrawFocus(box);
    }
}
