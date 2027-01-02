using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page;

/// <summary>The people as cards along the bottom, in one row or two, with the filters and the sort at its left (points 2071, 2074, 2077).</summary>
/// <param name="rows">How many rows of cards at first.</param>
public sealed partial class UnitTray(KitTools kit, Action<PersonView> shows, int rows = 2) : Screen<Shown<PersonView>>
{
    private const float FiltersWide = 128, Between = 4, FilterSide = 40, FilterStep = 47, SortHigh = 34, MoreWide = 40, DarkAbove = 80;
    private static readonly PersonFilter[] All =
        [PersonFilter.Mercs, PersonFilter.Thralls, PersonFilter.Idle, PersonFilter.Hurt, PersonFilter.Melee, PersonFilter.Ranged, PersonFilter.Magic, PersonFilter.Spirit];

    private readonly List<Laid> _cards = [], _gone = [];
    private PickedBy _by = new([], new(SortKind.Joined));
    private Control? _menu, _filters;
    private (int Rows, PickedBy By) _filtersAre;
    private int _rows = rows, _first;
    private float _wasHigh;

    /// <param name="At">Its place, from the left.</param>
    private sealed record Laid(int At, SortBy Sort, PersonView View, float Side, UnitCard Card);

    /// <summary>Only these, in this order, whatever else is picked. Null: everybody.</summary>
    public Seq<Id<Unit>>? Only { get; set { if (field != value) { (field, _first) = (value, 0); Fill(); } } }

    /// <summary>Over the fort: it grows dark above the cards and behind them, as behind the goods (D-1103 points 4361, 4741).</summary>
    public bool HasVeil { private get; init; }

    public override void _Draw()
    {
        float cards = Size.Y - High + SortHigh + 4;
        if (HasVeil) Dusk.FromAbove(this, new(0, cards - DarkAbove, Size.X, Size.Y - cards + DarkAbove), DarkAbove);
    }

    /// <summary>It is higher or lower now, or away.</summary>
    public event Action? HeightChanged;

    /// <summary>How much of the page it takes at the bottom.</summary>
    public float High => _rows == 0 ? SortHigh + 8 : SortHigh + 4 + _rows * (Side + Between) + 2;

    /// <summary>As many cards as fill the row from end to end, each a little smaller than it could be (point 4330).</summary>
    private int InARow => Math.Max(1, (int)MathF.Ceiling((Size.X - FiltersWide + Between) / (UnitCard.Side + Between)));
    private float Side => Size.X <= FiltersWide ? UnitCard.Side : MathF.Floor((Size.X - FiltersWide + Between) / InARow - Between);

    /// <summary>Whose card lies there.</summary>
    /// <param name="at">On the screen.</param>
    public PersonView? PersonAt(Vector2 at) => _cards.Find(laid => laid.Card.GetGlobalRect().HasPoint(at))?.View;

    /// <summary>Their card, if it is one of those that are seen.</summary>
    public Control? CardOf(Id<Unit> unit) => _cards.Find(laid => laid.View.Unit == unit)?.Card;

    /// <summary>The row of cards, where somebody can be put down.</summary>
    public Rect2 Row => new(GlobalPosition + new Vector2(FiltersWide, Size.Y - High + SortHigh), new(Size.X - FiltersWide, High - SortHigh));

    public override void _Ready()
    {
        MouseFilter = MouseFilterEnum.Ignore;
        Resized += () =>
        {
            Fill();
            if (_wasHigh == High) return;
            _wasHigh = High;
            HeightChanged?.Invoke();
        };
    }

    protected override void Lay(Shown<PersonView>? before) => Fill();

    private void Fill()
    {
        if (!HasView) return;
        QueueRedraw();
        kit.Turns.Forget(this);
        ClearGone();
        // Cards that stay the same are only put elsewhere: making them is most of the work.
        _gone.AddRange(_cards);
        _cards.Clear();
        _menu = null;
        foreach (Node old in GetChildren().Where(child => child is not UnitCard && child != _filters)) old.QueueFree();
        if (Size.X > 0) LayOut();
        // Whoever isn't seen any more lies under the new cards until the last of them is made.
        kit.Turns.Take(this, () =>
        {
            ClearGone();
            // The keyboard goes from card to card in their order.
            foreach (Laid laid in _cards.OrderBy(laid => laid.At)) MoveChild(laid.Card, -1);
        });
    }

    private void ClearGone()
    {
        foreach (Laid gone in _gone) gone.Card.QueueFree();
        _gone.Clear();
    }

    private void LayOut()
    {
        SortPlate sorted = new(kit, _by.Sort, Only?.Count ?? View.All.Count, OpenOrders) { Position = new(FiltersWide, Size.Y - High) };
        AddChild(sorted);
        Filters();
        if (_rows == 0) return;

        (int inRow, float side) = (InARow, Side);
        int all = inRow * _rows;
        // What the rounding leaves goes between the cards, so that the last one ends where the row does.
        float step = inRow == 1 ? 0 : (Size.X - FiltersWide - side) / (inRow - 1);
        Seq<PersonView> cards = Passing();
        _first = Math.Clamp(_first, 0, Math.Max(0, cards.Count - all));
        for (int at = 0; at < all && _first + at < cards.Count; at++)
        {
            (int own, PersonView card, SortBy sort) = (at, cards[_first + at], _by.Sort);
            Vector2 where = new Vector2(MathF.Round(at % inRow * step), at / inRow * (side + Between)) + new Vector2(FiltersWide, Size.Y - High + SortHigh + 4);
            int kept = _gone.FindIndex(laid => laid.Sort == sort && laid.View == card && laid.Side == side);
            if (kept < 0)
            {
                kit.Turns.Take(this, () => Put(new(own, sort, card, side, new(kit, sort, card, () => shows(card), side) { Position = where })));
                continue;
            }
            _cards.Add(_gone[kept] with { At = own });
            _gone.RemoveAt(kept);
            _cards[^1].Card.Position = where;
        }
        if (cards.Count > all) AddChild(new MoreButton(kit, () => Turn(all)) { Position = new(FiltersWide + sorted.Size.X + 6, Size.Y - High), Size = new(MoreWide, 32) });
    }

    private void Put(Laid laid)
    {
        AddChild(laid.Card);
        _cards.Add(laid);
    }

    // From the end it goes on at the beginning.
    private void Turn(int by)
    {
        _first = _first + by >= Passing().Count ? 0 : _first + by;
        Fill();
    }

    private void Filters()
    {
        float top = Size.Y - High + 2;
        if (_filters is not null && _filtersAre == (_rows, _by))
        {
            _filters.Position = new(24, top);
            return;
        }
        _filters?.QueueFree();
        _filtersAre = (_rows, _by);
        AddChild(_filters = new() { Position = new(24, top), MouseFilter = MouseFilterEnum.Ignore });
        _filters.AddChild(new RowsButton(kit, _rows, Lower) { Size = new(2 * FilterStep - 6, 30) });
        // Two columns; with one row of cards there is room for four of them only.
        IEnumerable<PersonFilter> shown = _rows == 0 ? [] : _rows == 1 ? All.Take(4) : All;
        foreach ((int at, PersonFilter filter) in shown.Index())
            _filters.AddChild(new RoundButton(kit, Choices.SignOf(filter), Choices.NameOf(filter), FilterSide, () => Switch(filter)) { Position = new(at % 2 * FilterStep, 42 + at / 2 * FilterStep), IsOn = _by.Filters.Contains(filter) });
    }

    private Seq<PersonView> Passing() => Only is not { } only ? View.All.By(_by) : only.Select(unit => View.All.FirstOrDefault(person => person.Unit == unit)).OfType<PersonView>().ToSeq();

    private void Switch(PersonFilter filter) => Pick(_by.Turned(filter));

    private void Pick(PickedBy by)
    {
        (_by, _first) = (by, 0);
        Fill();
    }

    /// <summary>What the cards can be sorted by, in a menu over them.</summary>
    private void OpenOrders()
    {
        if (_menu is not null)
        {
            Close();
            return;
        }
        Control over = new() { Position = new(FiltersWide, 0), Size = new(Size.X - FiltersWide, Size.Y - High - 6), MouseFilter = MouseFilterEnum.Ignore };
        AddChild(_menu = over);
        Choices.Open(over, Choices.Orders(kit, View.All).Select(order => new Toggle(kit, Choices.SignOf(order), Choices.NameOf(order), () => { Close(); Pick(_by with { Sort = order }); }) { HasName = true, IsOn = order == _by.Sort, SizeFlagsHorizontal = SizeFlags.ExpandFill }), Close, isBelow: true);

        void Close()
        {
            _menu?.QueueFree();
            _menu = null;
        }
    }

    /// <summary>Two rows, one, none, and two again.</summary>
    private void Lower()
    {
        _rows = (_rows + 2) % 3;
        Fill();
        HeightChanged?.Invoke();
    }
}

/// <summary>What the cards are sorted by, and how many people there are; pressed, it offers the other orders.</summary>
internal sealed partial class SortPlate : Pressable
{
    public SortPlate(KitTools kit, SortBy sort, int all, Action does) : base(kit, does)
    {
        Tip = new(Line.Of("people/sort"));
        const float High = 32, Sign = 27, Gap = 7;
        float x = 10;
        Put(new Icon(kit, Choices.SignOf(sort), null), Sign);
        string name = kit.Book.Say(Choices.NameOf(sort)), many = Numbers.Rounded(Amount.Of(all));
        Put(new Words(name, TextSize.Small, Weight.Bold) { Ink = Colours.OnDark }, Words.WidthOf(name, TextSize.Small, Weight.Bold));
        Put(new Icon(kit, "menus-and-layers/roster", null), Sign);
        Put(new Words(many, TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark }, Words.WidthOf(many, TextSize.Plain, Weight.Heavy));
        CustomMinimumSize = Size = new(x - Gap + 10, High);

        // Where each stands is reckoned here: a container would only know it once it is on the page.
        void Put(Control part, float wide)
        {
            (part.CustomMinimumSize, part.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
            AddChild(part);
            (part.Position, part.Size) = (new(x, part is Icon ? (High - Sign) / 2 : 0), new(wide, part is Icon ? Sign : High));
            x += wide + Gap;
        }
    }

    public override void _Draw()
    {
        Plates.Draw(this, new(Vector2.Zero, Size), State is PressState.Under or PressState.Pressed);
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>Fewer rows of cards, or all of them again.</summary>
internal sealed partial class RowsButton : Pressable
{
    private readonly bool _isUp;

    public RowsButton(KitTools kit, int rows, Action does) : base(kit, does)
    {
        _isUp = rows == 0;
        Tip = new(rows switch { 2 => Line.Of("fort-page/tray/one-row"), 1 => Line.Of("fort-page/tray/no-row"), _ => Line.Of("fort-page/tray/two-rows") });
    }

    public override void _Draw()
    {
        Plates.Draw(this, new(Vector2.Zero, Size), State is PressState.Under or PressState.Pressed);
        Drawn.Of(_isUp ? "chevron-up" : "chevron-down").Stamp(this, new(Size / 2 - new Vector2(13, 9), 26, 18), Colours.Gilt);
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>The next cards.</summary>
internal sealed partial class MoreButton : Pressable
{
    public MoreButton(KitTools kit, Action does) : base(kit, does) => Tip = new(Line.Of("fort-page/tray/more"));

    public override void _Draw()
    {
        Plates.Draw(this, new(Vector2.Zero, Size), State is PressState.Under or PressState.Pressed);
        Drawn.Of("then").Stamp(this, new(Size / 2 - new Vector2(13, 9), 26, 18), Colours.Gilt);
        DrawFocus(new(Vector2.Zero, Size));
    }
}
