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
    private const float FiltersWide = 128, Between = 4, FilterSide = 40, FilterStep = 47, SortHigh = 34, MoreWide = 30;
    private static readonly PersonFilter[] All =
        [PersonFilter.Mercs, PersonFilter.Thralls, PersonFilter.Idle, PersonFilter.Hurt, PersonFilter.Melee, PersonFilter.Ranged, PersonFilter.Magic, PersonFilter.Spirit];

    private readonly List<Laid> _cards = [];
    private PickedBy _by = PickedBy.Everybody;
    private Control? _menu;
    private int _rows = rows, _first;

    private sealed record Laid(SortBy Sort, PersonView View, UnitCard Card);

    /// <summary>Only these, in this order, whatever else is picked. Null: everybody.</summary>
    public Seq<Id<Unit>>? Only { get; set { if (field != value) { (field, _first) = (value, 0); Fill(); } } }

    /// <summary>It is higher or lower now, or away.</summary>
    public event Action? HeightChanged;

    /// <summary>How much of the page it takes at the bottom.</summary>
    public float High => _rows == 0 ? SortHigh + 8 : SortHigh + 4 + _rows * (UnitCard.Whole.Y + Between) + 2;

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
        Resized += Fill;
    }

    protected override void Lay(Shown<PersonView>? before) => Fill();

    private void Fill()
    {
        if (!HasView) return;
        // Cards that stay the same are only put elsewhere: making them is most of the work.
        List<Laid> before = [.. _cards];
        _cards.Clear();
        _menu = null;
        foreach (Node old in GetChildren().Where(child => child is not UnitCard)) old.QueueFree();
        if (Size.X > 0) Fill(before);
        foreach (Laid gone in before) gone.Card.QueueFree();
    }

    private void Fill(List<Laid> before)
    {
        AddChild(new SortPlate(kit, _by.Sort, Only?.Count ?? View.All.Count, OpenOrders) { Position = new(FiltersWide, Size.Y - High) });
        Filters();
        if (_rows == 0) return;

        float wide = Size.X - FiltersWide - 2 * MoreWide;
        int inRow = Math.Max(1, (int)((wide + Between) / (UnitCard.Whole.X + Between))), all = inRow * _rows;
        Seq<PersonView> cards = Passing();
        _first = Math.Clamp(_first, 0, Math.Max(0, cards.Count - all));
        for (int at = 0; at < all && _first + at < cards.Count; at++)
        {
            PersonView card = cards[_first + at];
            Vector2 where = new(at % inRow * (UnitCard.Whole.X + Between), at / inRow * (UnitCard.Whole.Y + Between));
            int kept = before.FindIndex(laid => laid.Sort == _by.Sort && laid.View == card);
            Laid laid = kept >= 0 ? before[kept] : new(_by.Sort, card, new(kit, _by.Sort, card, () => shows(card)));
            if (kept >= 0) before.RemoveAt(kept);
            else AddChild(laid.Card);
            laid.Card.Position = where + new Vector2(FiltersWide, Size.Y - High + SortHigh + 4);
            // The keyboard goes from card to card in their order.
            MoveChild(laid.Card, -1);
            _cards.Add(laid);
        }
        if (cards.Count > all) AddChild(new MoreButton(kit, () => Turn(all)) { Position = new(FiltersWide + inRow * (UnitCard.Whole.X + Between) + 2, Size.Y - UnitCard.Whole.Y - 50), Size = new(MoreWide, 90) });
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
        AddChild(new RowsButton(kit, _rows, Lower) { Position = new(24, top), Size = new(2 * FilterStep - 6, 30) });
        // Two columns; with one row of cards there is room for four of them only.
        IEnumerable<PersonFilter> shown = _rows == 0 ? [] : _rows == 1 ? All.Take(4) : All;
        foreach ((int at, PersonFilter filter) in shown.Index())
            AddChild(new RoundButton(kit, Choices.SignOf(filter), Choices.NameOf(filter), FilterSide, () => Switch(filter)) { Position = new(24 + at % 2 * FilterStep, top + 42 + at / 2 * FilterStep), IsOn = _by.Filters.Contains(filter) });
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
        Choices.Open(over, Choices.Orders(View.All).Select(order => new Toggle(kit, Choices.SignOf(order), Choices.NameOf(order), () => { Close(); Pick(_by with { Sort = order }); }) { HasName = true, IsOn = order == _by.Sort, SizeFlagsHorizontal = SizeFlags.ExpandFill }), Close, isBelow: true);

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
        HBoxContainer row = new() { Position = new(10, 1), MouseFilter = MouseFilterEnum.Ignore };
        row.AddThemeConstantOverride("separation", 7);
        row.AddChild(new Icon(kit, Choices.SignOf(sort), null) { CustomMinimumSize = new(27, 27) });
        row.AddChild(new Words(kit, Choices.NameOf(sort), TextSize.Small, Weight.Bold) { Ink = Colours.OnDark });
        row.AddChild(new Icon(kit, "menus-and-layers/roster", null) { CustomMinimumSize = new(27, 27) });
        row.AddChild(new Words(Numbers.Rounded(Amount.Of(all)), TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark });
        AddChild(row);
        Size = row.GetCombinedMinimumSize() + new Vector2(20, 0);
        CustomMinimumSize = Size = Size with { Y = 32 };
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
        Vector2 middle = Size / 2;
        float way = _isUp ? -1 : 1;
        DrawPolyline([middle + new Vector2(-11, -5 * way), middle + new Vector2(0, 6 * way), middle + new Vector2(11, -5 * way)], Colours.Gilt, 3.5f, true);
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
        Vector2 middle = Size / 2;
        DrawColoredPolygon([middle + new Vector2(-5, -12), middle + new Vector2(7, 0), middle + new Vector2(-5, 12)], Colours.Gilt);
        DrawFocus(new(Vector2.Zero, Size));
    }
}
