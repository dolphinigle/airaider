using Godot;
using Misfits.Core;
using Misfits.Game.Asked;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>
/// The battle items over the list of people (picture quest-5-battle-items): the squad side by side, under each what only their way to fight can carry, and
/// below that what anyone can. An item is dragged onto somebody, or pressed: then one for anyone goes to whoever is picked above.
/// </summary>
internal sealed partial class ItemsPanel : Control
{
    private const float Edge = 24, Gap = 8, HeadHigh = 64, WhoHigh = 92;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly ItemHand _hand;
    private readonly SignButton _close;
    private readonly Words _title;
    private readonly Control _all = new() { MouseFilter = MouseFilterEnum.Ignore };
    private SquadSheet? _sheet;
    private int _for = 1;

    public ItemsPanel(KitTools kit, Playing playing, ItemHand hand, Action closes)
    {
        (_kit, _playing, _hand) = (kit, playing, hand);
        _close = new(kit, "cross", Line.Of("kit/close"), closes);
        _title = new(kit, Line.Of("board/items"), TextSize.Heading, Weight.Heavy) { IsSign = true, Position = new(Edge + 4, 20), Size = new(420, 42) };
        Ornament sheet = new(kit, "seat-paper") { Ends = .3f };
        foreach (Control part in new Control[] { sheet, _title, _close, _all }) AddChild(part);
        Resized += () =>
        {
            sheet.Size = Size;
            (_close.Position, _close.Size) = (new(Size.X - Edge - 46, 17), new(46, 46));
            Lay();
        };
    }

    /// <param name="place">Whose box was pressed.</param>
    public void For(int place)
    {
        _for = place;
        Lay();
    }

    /// <summary>An item is held: whoever could take it glows.</summary>
    public void Ask(Func<int, bool>? takes)
    {
        foreach (ItemSeat seat in _all.GetChildren().OfType<ItemSeat>()) seat.IsAsked = takes?.Invoke(seat.Place) ?? false;
    }

    public void Show(SquadSheet sheet)
    {
        if (sheet.Equals(_sheet)) return;
        _sheet = sheet;
        if (sheet.Seats.FirstOrDefault(seat => seat.Place == _for)?.Who is null) _for = sheet.Seats.FirstOrDefault(seat => seat.Who is not null)?.Place ?? 1;
        Lay();
    }

    private void Lay()
    {
        foreach (Node old in _all.GetChildren()) old.QueueFree();
        if (_sheet is not { } sheet || Size.X <= 0) return;
        const int Columns = 3;
        float wide = (Size.X - 2 * Edge - (Columns - 1) * Gap) / Columns, lowest = 0;
        // As they stand on the stage: the first of them foremost, at the right.
        SquadSeat[] seats = [.. sheet.Seats.Reverse()];
        foreach ((int column, SquadSeat seat) in seats.Index())
        {
            float left = Edge + column * (wide + Gap), down = HeadHigh + 6;
            if (seat.Who is not { } who) continue;
            ItemSeat head = new(_kit, seat, seat.Place == _for, () => For(seat.Place), () => _playing.Does(new Unpack(who.Unit))) { Position = new(left, down), Size = new(wide, WhoHigh) };
            _hand.Binds(head, who.Item, seat.Place, onto: seat.Place);
            _all.AddChild(head);
            down += WhoHigh + Gap;
            foreach (ItemChoice item in seat.Items.Where(item => !item.IsForAll))
            {
                Put(item, seat, new(left, down), wide);
                down += ItemTile.High + Gap;
            }
            lowest = Math.Max(lowest, down);
            if (column + 1 < seats.Length && seats[column + 1].Who is { } next) Swap(who, next, new(left + wide + Gap / 2, HeadHigh + 6 + WhoHigh / 2));
        }

        if (sheet.Seats.FirstOrDefault(seat => seat.Place == _for) is not { Who: not null } taker) return;
        _all.AddChild(new Words(_kit, Line.Of("board/for-anyone"), TextSize.Plain, Weight.Heavy) { Position = new(Edge + 4, lowest + 2), Size = new(400, 30) });
        foreach ((int at, ItemChoice item) in taker.Items.Where(item => item.IsForAll).Index())
            Put(item, taker, new(Edge + at % Columns * (wide + Gap), lowest + 36 + at / Columns * (ItemTile.High + Gap)), wide);
    }

    private void Put(ItemChoice item, SquadSeat seat, Vector2 at, float wide)
    {
        ItemTile tile = new(_kit, item, seat.Place, Does(item, seat)) { Position = at, Size = new(wide, ItemTile.High) };
        _hand.Binds(tile, item.Item, from: null, onto: null);
        _all.AddChild(tile);
    }

    /// <summary>A press takes it along, buys what is missing for it first, or puts it back.</summary>
    private Action Does(ItemChoice item, SquadSeat seat) => () =>
    {
        if (item.CarriedBy == seat.Place) _playing.Does(new Unpack(seat.Who!.Unit));
        else if (item.Does is { } pack) _playing.Does(pack);
        else if (item.Buys is { } buys) _playing.Does(buys.Does);
    };

    /// <summary>Only where both may carry what the other has.</summary>
    private void Swap(SquadMember one, SquadMember other, Vector2 middle)
    {
        if (one.Item is null && other.Item is null) return;
        (SquadMember to, SquadMember from) = other.Item is null ? (other, one) : (one, other);
        Pack swap = new(to.Unit, from.Item!.Value, from.Unit);
        const float Side = 44;
        _all.AddChild(new SignButton(_kit, "sort", Line.Of("board/swap"), () => _playing.Does(swap), Side)
        {
            Position = middle - new Vector2(Side, Side) / 2,
            Size = new(Side, Side),
            WhyNot = _playing.Game()?.Refuse(swap) is { } no ? [no.Why] : [],
            ZIndex = 1,
        });
    }
}

/// <summary>One of the squad over their items: face, seat, and what they carry. A press picks them for the items anyone can carry.</summary>
internal sealed partial class ItemSeat : Pressable
{
    private readonly bool _isPicked;

    public int Place { get; }
    /// <summary>They could take the item that is held.</summary>
    public bool IsAsked { get; set { field = value; QueueRedraw(); } }

    public ItemSeat(KitTools kit, SquadSeat seat, bool isPicked, Action picks, Action putsBack) : base(kit, picks)
    {
        (_isPicked, Place) = (isPicked, seat.Place);
        SquadMember who = seat.Who!;
        this.Meets(kit, who.Unit);
        AddChild(new FaceBox(kit, who.Unit, who.Look) { Position = new(7, 7), Size = new(78, 78) });
        AddChild(new SeatNumber(kit, seat.Place, 34) { Position = new(0, 0) });
        if (seat.Items.FirstOrDefault(item => item.Item == who.Item) is not { } carried) return;
        Tip = new(carried.Name);
        AddChild(new Icon(kit, "battle-items/" + carried.Item, carried.Name) { CustomMinimumSize = Vector2.Zero, Position = new(94, 12), Size = new(66, 66) });
        AddChild(new SignButton(kit, "cross", Line.Of("board/take-off"), putsBack, 32) { Position = new(164, 7), Size = new(32, 32) });
    }

    public override void _Draw()
    {
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, IsAsked ? Colours.Good : _isPicked ? Colours.Picked : null);
        look.BgColor = _isPicked ? Colours.PickedCard : Colours.Card;
        look.SetBorderWidthAll(_isPicked || IsAsked ? 4 : 2);
        DrawStyleBox(look, new(Vector2.Zero, Size));
        if (Tip is null)
        {
            Rect2 box = new(97, 15, 62, 62);
            Vector2[] corners = [box.Position, new(box.End.X, box.Position.Y), box.End, new(box.Position.X, box.End.Y)];
            for (int side = 0; side < corners.Length; side++) DrawDashedLine(corners[side], corners[(side + 1) % corners.Length], Colours.Faint, 3, 8);
        }
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>A battle item: its picture, its name, what it does, the good it uses up, and the foes' mod it is made against, green where these foes have it.</summary>
internal sealed partial class ItemTile : Pressable
{
    public const float High = 106;
    private const float Left = 64, Right = 204;
    private readonly ItemChoice _item;
    private readonly bool _isTheirs;

    public ItemChoice Item => _item;

    /// <param name="place">Of whoever would carry it.</param>
    public ItemTile(KitTools kit, ItemChoice item, int place, Action does) : base(kit, does)
    {
        (_item, _isTheirs) = (item, item.CarriedBy == place);
        if (item.WhyNot is { } why && item.Buys is null) WhyNot = [why];
        Tip = item.Buys is null ? null : new(Line.Of("board/buys"));
        bool isUsed = item.CarriedBy is not null && !_isTheirs;
        Control inside = new() { MouseFilter = MouseFilterEnum.Ignore, Modulate = Colors.White with { A = isUsed ? .5f : 1 } };
        AddChild(inside);
        // At the left its picture, what it costs and whom it is made against; at the right its name and what it does.
        inside.AddChild(new Icon(kit, "battle-items/" + item.Item, null) { CustomMinimumSize = Vector2.Zero, Position = new(7, 5), Size = new(46, 46) }.Asking(kit, new Topic.OfBattleItem(item.Item)));
        // What it does begins where its name ends.
        Words name = new(kit, item.Name, TextSize.Small, Weight.Heavy) { Wraps = true, Position = new(Left, 3) };
        float says = item.Beats is null ? Left : Left + 38, ends = 3 + name.HighAt(Right - Left);
        name.Size = new(Right - Left, ends - 3);
        inside.AddChild(name);
        float down = 52;
        foreach (PriceView price in item.Price.AsEnumerable())
        {
            inside.AddChild(new Icon(kit, Prices.IconOf(price), price.Name) { CustomMinimumSize = Vector2.Zero, Position = new(7, down), Size = new(23, 23) });
            inside.AddChild(new Words(Numbers.Rounded(price.HowMuch), TextSize.Small, Weight.Heavy) { Ink = price.IsShort ? Colours.Bad : Colours.Ink, Position = new(32, down - 1), Size = new(30, 25) });
            down += 25;
        }
        if (item.Beats is { } beats)
        {
            inside.AddChild(new Plate(item.BeatsHere ? Colours.Good : Colours.Faint) { Position = new(Left, ends + 3), Size = new(34, 34) });
            inside.AddChild(new Icon(kit, FightSigns.Of(beats.Key), Line.Of(item.BeatsHere ? "board/beats-here" : "board/beats", ("mod", beats.Name))) { CustomMinimumSize = Vector2.Zero, Position = new(Left + 3, ends + 6), Size = new(28, 28) }.Asking(kit, new Topic.OfFoeMod(beats.Key)));
        }
        if (item.About.Count > 0) inside.AddChild(new Words(string.Join(". ", item.About.Select(kit.Book.Say)), TextSize.Small) { GivesWay = true, Position = new(says, ends), Size = new(Right - says, High - 4 - ends) });
        if (isUsed) AddChild(new Words($"{item.CarriedBy}", TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Right, Position = new(140, High - 42), Size = new(60, 38) });
    }

    public override void _Draw()
    {
        Color line = _isTheirs ? Colours.Picked : _item.BeatsHere ? Colours.Good : Colours.Faint;
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Card, line);
        look.BgColor = _isTheirs || State is PressState.Under or PressState.Pressed ? Colours.PickedCard : State == PressState.Impossible ? Colours.Sunk : Colours.Card;
        look.SetBorderWidthAll(_isTheirs || _item.BeatsHere ? 4 : 2);
        DrawStyleBox(look, new(Vector2.Zero, Size));
        DrawFocus(new(Vector2.Zero, Size));
    }
}
