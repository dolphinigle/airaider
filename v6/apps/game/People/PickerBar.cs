using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>
/// The bar over every list of people: filters as icons, cards or rows, how many are shown, a funnel for one trait or people, and one button for the order.
/// It changes only what it is told to show; who holds the list does the rest.
/// </summary>
internal sealed partial class PickerBar : HBoxContainer
{
    public const float High = 54;
    private readonly KitTools _kit;
    private readonly Action<PickedBy> _pick;
    private readonly Action<bool> _asCards;
    private readonly Func<Seq<PersonView>> _all;
    private readonly List<(PersonFilter Filter, Toggle Button)> _filters = [];
    private readonly Words _count = new("", TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Right, SizeFlagsHorizontal = SizeFlags.ExpandFill, GivesWay = true };
    private readonly Toggle _cards, _rows, _only, _sort;
    private PickedBy _by = PickedBy.Everybody;

    /// <param name="all">Everybody there is, filtered or not: the funnel offers only what somebody has.</param>
    /// <param name="over">Where the menus of the funnel and the order lie: over the list.</param>
    public PickerBar(KitTools kit, Seq<Seq<PersonFilter>> filters, Func<Seq<PersonView>> all, Control over, Action<PickedBy> pick, Action<bool> asCards)
    {
        (_kit, _pick, _all, _asCards) = (kit, pick, all, asCards);
        CustomMinimumSize = new(0, High);
        AddThemeConstantOverride("separation", 4);
        foreach (Seq<PersonFilter> group in filters)
        {
            if (_filters.Count > 0) AddChild(new Control { CustomMinimumSize = new(8, 0) });
            foreach (PersonFilter filter in group)
            {
                Toggle button = new(kit, SignOf(filter), NameOf(filter), () => pick(_by.Turned(filter)));
                _filters.Add((filter, button));
                AddChild(button);
            }
        }
        AddChild(_count);
        AddChild(new Control { CustomMinimumSize = new(8, 0) });
        _cards = new(kit, null, Line.Of("people/cards"), () => AsCards(true));
        _rows = new(kit, null, Line.Of("people/rows"), () => AsCards(false));
        _only = new(kit, null, Line.Of("people/only"), () => Open(over, Only())) { DrawnSign = "funnel" };
        _sort = new(kit, null, Line.Of("people/sort"), () => Open(over, Orders())) { DrawnSign = "sort" };
        foreach (Toggle button in new[] { _cards, _rows, _only, _sort }) AddChild(button);
    }

    /// <summary>Its open menu, if there is one.</summary>
    private Control? _menu;

    public void Show(PickedBy by, bool isCards, int shown, int all)
    {
        _by = by;
        foreach ((PersonFilter filter, Toggle button) in _filters) button.IsOn = by.Filters.Contains(filter);
        (_cards.IsOn, _rows.IsOn, _only.IsOn) = (isCards, !isCards, by.Only is not null);
        _only.Beside = by.Only is { } only ? SignOf(only) : null;
        _sort.Beside = SignOf(by.Sort);
        _count.Text = _kit.Book.Say(Line.Of("people/count", ("shown", Amount.Of(shown)), ("all", Amount.Of(all))));
    }

    public void CloseMenu()
    {
        _menu?.QueueFree();
        _menu = null;
    }

    private void AsCards(bool isCards)
    {
        CloseMenu();
        _asCards(isCards);
    }

    private void Open(Control over, IEnumerable<Control> choices)
    {
        bool wasOpen = _menu is not null;
        CloseMenu();
        if (wasOpen) return;
        Sheet menu = new(SheetKind.Sheet);
        GridContainer grid = new() { Columns = 5 };
        grid.AddThemeConstantOverride("h_separation", 6);
        grid.AddThemeConstantOverride("v_separation", 4);
        foreach (Control choice in choices) grid.AddChild(choice);
        menu.Inside.AddChild(grid);
        // Whatever is pressed beside it closes it.
        Control around = new() { MouseFilter = MouseFilterEnum.Stop };
        around.SetAnchorsPreset(LayoutPreset.FullRect);
        around.GuiInput += happened => { if (happened is InputEventMouseButton { Pressed: true }) CloseMenu(); };
        around.AddChild(menu);
        menu.SetAnchorsAndOffsetsPreset(LayoutPreset.TopWide);
        over.AddChild(around);
        _menu = around;
    }

    private IEnumerable<Control> Orders()
    {
        List<SortBy> orders = [SortBy.Level, new(SortKind.Place), new(SortKind.Spirits)];
        Seq<PersonView> all = _all();
        if (all.Any(person => person.Captive is not null)) orders = [new(SortKind.Newest), SortBy.Level, new(SortKind.Price), new(SortKind.Obedience)];
        if (all.Count > 0) orders.AddRange(all[0].Attributes.Select(attribute => new SortBy(SortKind.Attribute, attribute.Attribute.Name)));
        orders.AddRange(all.SelectMany(person => person.Skills).Select(skill => skill.Skill.Name).Distinct().Order(StringComparer.Ordinal).Select(skill => new SortBy(SortKind.Skill, skill)));
        return orders.Select(order => Choice(SignOf(order), NameOf(order), order == _by.Sort, () => _pick(_by with { Sort = order })));
    }

    private IEnumerable<Control> Only()
    {
        yield return Choice(Signs.Is + "in-the-squad", Line.Of("people/everybody"), _by.Only is null, () => _pick(_by with { Only = null }));
        Seq<PersonView> all = _all();
        var peoples = all.Select(person => person.People).Distinct().Select(people => (Only: new OnlyWho(OnlyKind.People, people.Name), Name: Line.Of($"units/peoples/{people}/name")));
        var genders = all.Select(person => person.Gender).Distinct().Select(gender => (Only: new OnlyWho(OnlyKind.Gender, gender.ToString()), Name: NameOf(gender)));
        var marks = all.SelectMany(person => person.Marks).DistinctBy(mark => mark.Key).OrderBy(mark => mark.Kind).ThenBy(mark => mark.Key, StringComparer.Ordinal).Select(mark => (Only: new OnlyWho(OnlyKind.Mark, mark.Key), mark.Name));
        foreach ((OnlyWho only, Line name) in peoples.Concat(genders).Concat(marks)) yield return Choice(SignOf(only), name, only == _by.Only, () => _pick(_by with { Only = only }));
    }

    private Toggle Choice(string? sign, Line name, bool isOn, Action does) => new(_kit, sign, name, () => { CloseMenu(); does(); }) { HasName = true, IsOn = isOn, SizeFlagsHorizontal = SizeFlags.ExpandFill };

    private string SignOf(OnlyWho only) => only.Kind switch
    {
        OnlyKind.People => Signs.Of(new Key<Units.People>(only.Key)),
        OnlyKind.Gender => Signs.Of(Enum.Parse<Gender>(only.Key)),
        _ => _all().SelectMany(person => person.Marks).Where(mark => mark.Key == only.Key).Select(mark => Signs.Of(mark, Gender.Man)).FirstOrDefault() ?? Signs.Is + "in-the-squad",
    };

    private static string SignOf(SortBy order) => order.Kind switch
    {
        SortKind.Level => Signs.Numbers + "experience",
        SortKind.Spirits => Signs.Numbers + "morale",
        SortKind.Place => Signs.Numbers + "work",
        SortKind.Price => Signs.Numbers + "gold",
        SortKind.Obedience => Signs.Numbers + "obedience",
        SortKind.Newest => "time/calendar",
        _ => Signs.Skills + order.Of,
    };

    private static Line NameOf(SortBy order) => order.Kind switch
    {
        SortKind.Level => Line.Of("people/level"),
        SortKind.Spirits => Line.Of("people/morale"),
        SortKind.Place => Line.Of("people/workplace"),
        SortKind.Price => Line.Of("people/price"),
        SortKind.Obedience => Line.Of("people/obedience"),
        SortKind.Newest => Line.Of("people/newest"),
        SortKind.Attribute => Line.Of($"units/attributes/{order.Of}/name"),
        _ => Line.Of($"units/skills/{order.Of}/name"),
    };

    private static Line NameOf(Gender gender) => gender == Gender.Man ? Line.Of("people/man") : Line.Of("people/woman");

    private static string SignOf(PersonFilter filter) => filter switch
    {
        PersonFilter.Mercs => Signs.Is + "merc",
        PersonFilter.Thralls => Signs.Is + "thrall",
        PersonFilter.Idle => Signs.Is + "idle",
        PersonFilter.Away => Signs.Is + "on-a-quest",
        PersonFilter.Hurt => Signs.Is + "hurt",
        PersonFilter.Trained => Signs.Is + "trained-captive",
        PersonFilter.Untrained => Signs.Is + "captive",
        _ => Signs.Skills + filter.ToString().ToLowerInvariant(),
    };

    private static Line NameOf(PersonFilter filter) => filter switch
    {
        PersonFilter.Mercs => Line.Of("people/filter/mercs"),
        PersonFilter.Thralls => Line.Of("people/filter/thralls"),
        PersonFilter.Idle => Line.Of("people/filter/idle"),
        PersonFilter.Away => Line.Of("people/filter/away"),
        PersonFilter.Hurt => Line.Of("people/filter/hurt"),
        PersonFilter.Trained => Line.Of("people/filter/trained"),
        PersonFilter.Untrained => Line.Of("people/filter/untrained"),
        _ => Line.Of($"units/skills/{filter.ToString().ToLowerInvariant()}/name"),
    };
}
