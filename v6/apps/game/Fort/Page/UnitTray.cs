using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page;

/// <summary>The people as cards along the bottom, in one row or two, with the filters and the sort at its left (points 2071, 2074, 2077).</summary>
public sealed partial class UnitTray(KitTools kit, Action<CardView> shows) : Screen<TrayView>
{
    private const float FiltersWide = 128, Between = 4, FilterSide = 40, FilterStep = 47, SortHigh = 34, MoreWide = 30;
    private static readonly Filter[] All =
    [
        new(0, "what-a-unit-is-or-does/merc", "fort-page/filter/mercs", card => !card.IsThrall), new(0, "what-a-unit-is-or-does/thrall", "fort-page/filter/thralls", card => card.IsThrall),
        new(1, "what-a-unit-is-or-does/idle", "fort-page/filter/idle", card => card.IsIdle), new(1, "what-a-unit-is-or-does/hurt", "fort-page/filter/hurt", card => card.IsHurt),
        new(2, "skills-and-attributes/melee", "fort-page/filter/melee", card => card.Best == Knack.Melee), new(2, "skills-and-attributes/ranged", "fort-page/filter/ranged", card => card.Best == Knack.Ranged),
        new(2, "skills-and-attributes/magic", "fort-page/filter/magic", card => card.Best == Knack.Magic), new(2, "skills-and-attributes/crafting", "fort-page/filter/crafts", card => card.Best == Knack.Crafts),
    ];

    private readonly HashSet<Filter> _on = [];
    private readonly List<Laid> _cards = [];
    private int _rows = 2, _first;

    private sealed record Laid(string Sort, CardView View, UnitCard Card);

    /// <param name="Group">Filters of one group are alternatives.</param>
    private sealed record Filter(int Group, string Icon, string Name, Func<CardView, bool> Passes);

    /// <summary>It is higher or lower now, or away.</summary>
    public event Action? HeightChanged;

    /// <summary>How much of the page it takes at the bottom.</summary>
    public float High => _rows == 0 ? SortHigh + 8 : SortHigh + 4 + _rows * (UnitCard.Whole.Y + Between) + 2;

    public override void _Ready()
    {
        MouseFilter = MouseFilterEnum.Ignore;
        Resized += Fill;
    }

    protected override void Lay(TrayView? before) => Fill();

    private void Fill()
    {
        if (!HasView) return;
        // Cards that stay the same are only put elsewhere: making them is most of the work.
        List<Laid> before = [.. _cards];
        _cards.Clear();
        foreach (Node old in GetChildren().Where(child => child is not UnitCard)) old.QueueFree();
        if (Size.X > 0) Fill(before);
        foreach (Laid gone in before) gone.Card.QueueFree();
    }

    private void Fill(List<Laid> before)
    {
        AddChild(new SortPlate(kit, View) { Position = new(FiltersWide, Size.Y - High) });
        Filters();
        if (_rows == 0) return;

        float wide = Size.X - FiltersWide - 2 * MoreWide;
        int inRow = Math.Max(1, (int)((wide + Between) / (UnitCard.Whole.X + Between))), all = inRow * _rows;
        Seq<CardView> cards = Passing();
        _first = Math.Clamp(_first, 0, Math.Max(0, cards.Count - all));
        for (int at = 0; at < all && _first + at < cards.Count; at++)
        {
            CardView card = cards[_first + at];
            Vector2 where = new(at % inRow * (UnitCard.Whole.X + Between), at / inRow * (UnitCard.Whole.Y + Between));
            int kept = before.FindIndex(laid => laid.Sort == View.Sort && laid.View == card);
            Laid laid = kept >= 0 ? before[kept] : new(View.Sort, card, new(kit, View.Sort, card, () => shows(card)));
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
        IEnumerable<Filter> shown = _rows == 0 ? [] : _rows == 1 ? All.Take(4) : All;
        foreach ((int at, Filter filter) in shown.Index())
            AddChild(new RoundButton(kit, filter.Icon, Line.Of(filter.Name), FilterSide, () => Switch(filter)) { Position = new(24 + at % 2 * FilterStep, top + 42 + at / 2 * FilterStep), IsOn = _on.Contains(filter) });
    }

    /// <summary>Of each group those that are on are shown; a group with none on lets everybody pass.</summary>
    private Seq<CardView> Passing() => View.Cards.Where(card => _on.GroupBy(filter => filter.Group).All(group => group.Any(filter => filter.Passes(card)))).ToSeq();

    private void Switch(Filter filter)
    {
        if (!_on.Remove(filter)) _on.Add(filter);
        _first = 0;
        Fill();
    }

    /// <summary>Two rows, one, none, and two again.</summary>
    private void Lower()
    {
        _rows = (_rows + 2) % 3;
        Fill();
        HeightChanged?.Invoke();
    }
}

/// <summary>What the cards are sorted by, and how many people there are.</summary>
internal sealed partial class SortPlate : Control
{
    public SortPlate(KitTools kit, TrayView tray)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        HBoxContainer row = new() { Position = new(10, 1), MouseFilter = MouseFilterEnum.Ignore };
        row.AddThemeConstantOverride("separation", 7);
        row.AddChild(new Icon(kit, "skills-and-attributes/" + tray.Sort, tray.SortName) { CustomMinimumSize = new(27, 27) });
        row.AddChild(new Words(kit, tray.SortName, TextSize.Small, Weight.Bold) { Ink = Colours.OnDark });
        row.AddChild(new Icon(kit, "menus-and-layers/roster", Line.Of("fort-page/people")) { CustomMinimumSize = new(27, 27) });
        row.AddChild(new Words(Numbers.Rounded(Amount.Of(tray.Of)), TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark });
        AddChild(row);
        Size = row.GetCombinedMinimumSize() + new Vector2(20, 0);
        Size = Size with { Y = 32 };
    }

    public override void _Draw() => Plates.Draw(this, new(Vector2.Zero, Size), isLit: false);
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
