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
    private readonly Action<bool>? _asCards;
    private readonly Func<Seq<PersonView>> _all;
    private readonly List<(PersonFilter Filter, Toggle Button)> _filters = [];
    private readonly Words _count = new("", TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Right, SizeFlagsHorizontal = SizeFlags.ExpandFill, GivesWay = true, Least = 14 };
    private readonly Toggle _cards, _rows, _only, _sort;
    private PickedBy _by = PickedBy.Everybody;

    /// <param name="all">Everybody there is, filtered or not: the funnel offers only what somebody has.</param>
    /// <param name="asCards">None: it can't be shown as rows.</param>
    /// <param name="over">Where the menus of the funnel and the order lie: over the list.</param>
    public PickerBar(KitTools kit, Seq<Seq<PersonFilter>> filters, Func<Seq<PersonView>> all, Control over, Action<PickedBy> pick, Action<bool>? asCards)
    {
        (_kit, _pick, _all, _asCards) = (kit, pick, all, asCards);
        CustomMinimumSize = new(0, High);
        AddThemeConstantOverride("separation", 4);
        foreach (Seq<PersonFilter> group in filters)
        {
            if (_filters.Count > 0) AddChild(new Control { CustomMinimumSize = new(8, 0) });
            foreach (PersonFilter filter in group)
            {
                Toggle button = new(kit, Choices.SignOf(filter), Choices.NameOf(filter), () => pick(_by.Turned(filter)));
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
        _cards.Visible = _rows.Visible = asCards is not null;
    }

    internal Toggle RowsButton => _rows;

    /// <summary>It begins further right, for what stands at its left.</summary>
    public void BeginAt(float left)
    {
        Control room = new() { CustomMinimumSize = new(left, 0), MouseFilter = MouseFilterEnum.Ignore };
        AddChild(room);
        MoveChild(room, 0);
    }

    /// <summary>It says how many are shown; where there is no room for it, it doesn't.</summary>
    public bool HasCount { get; init; } = true;

    /// <summary>It can also be sorted by who gains most of what is in hand.</summary>
    public bool HasGain { get; init; }

    /// <summary>In a narrow column: without the funnel, and without how many are shown.</summary>
    public bool IsNarrow { init => (_count.Modulate, _only.Visible) = (value ? Colors.Transparent : Colors.White, !value); }

    /// <summary>Its open menu, if there is one.</summary>
    private Control? _menu;

    public void Show(PickedBy by, bool isCards, int shown, int all)
    {
        _by = by;
        foreach ((PersonFilter filter, Toggle button) in _filters) button.IsOn = by.Filters.Contains(filter);
        (_cards.IsOn, _rows.IsOn, _only.IsOn) = (isCards, !isCards, by.Only is not null);
        _only.Beside = by.Only is { } only ? SignOf(only) : null;
        _sort.Beside = Choices.SignOf(by.Sort);
        if (HasCount) _count.Text = shown == all ? $"{all}" : _kit.Book.Say(Line.Of("people/count", ("shown", Amount.Of(shown)), ("all", Amount.Of(all))));
    }

    public void CloseMenu()
    {
        _menu?.QueueFree();
        _menu = null;
    }

    private void AsCards(bool isCards)
    {
        CloseMenu();
        _asCards?.Invoke(isCards);
    }

    private void Open(Control over, IEnumerable<Control> choices)
    {
        bool wasOpen = _menu is not null;
        CloseMenu();
        if (!wasOpen) _menu = Choices.Open(over, choices, CloseMenu);
    }

    private IEnumerable<Control> Orders() => (HasGain ? Choices.Orders(_kit, _all()).Prepend(new(SortKind.Gain)) : Choices.Orders(_kit, _all())).Select(order => Choice(Choices.SignOf(order), Choices.NameOf(order), order == _by.Sort, () => _pick(_by with { Sort = order })));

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

    private static Line NameOf(Gender gender) => gender == Gender.Man ? Line.Of("people/man") : Line.Of("people/woman");
}
