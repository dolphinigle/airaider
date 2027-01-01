using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Records;
using Misfits.Retirement;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People.Memories;

/// <summary>Over somebody's memories: their years in a row, and under it what to see only, each choice with how many it brings.</summary>
internal sealed partial class MemoryBar : Control
{
    public const float High = RowHigh * 2;
    private const float RowHigh = 56, Pale = .42f;
    private const int YearsInSight = 12;
    private readonly KitTools _kit;
    private readonly Control _over;
    private readonly Action<MemoryChoice> _choose;
    private readonly HBoxContainer _years = new(), _filters = new();
    private MemoriesView? _view;
    private MemoryChoice? _choice;
    private Control? _menu;
    private int _firstYear;

    /// <param name="over">Where the menus lie.</param>
    public MemoryBar(KitTools kit, Control over, Action<MemoryChoice> choose)
    {
        (_kit, _over, _choose) = (kit, over, choose);
        (_years.Size, _filters.Position) = (new(0, RowHigh), new(0, RowHigh));
        foreach (HBoxContainer row in new[] { _years, _filters })
        {
            row.AddThemeConstantOverride("separation", 6);
            AddChild(row);
        }
        Resized += () => (_years.Size, _filters.Size) = (new(Size.X, RowHigh), new(Size.X, RowHigh));
    }

    public void Show(MemoriesView view, MemoryChoice choice)
    {
        (_view, _choice) = (view, choice);
        // The chosen year stays in sight.
        int last = Math.Max(view.Years[0], view.Years[^1] - YearsInSight + 1);
        if (_firstYear == 0 || _firstYear < view.Years[0]) _firstYear = last;
        if (choice.Span == MemorySpan.Year) _firstYear = Math.Clamp(_firstYear, Math.Max(view.Years[0], choice.Year - YearsInSight + 1), choice.Year);
        _firstYear = Math.Min(_firstYear, last);
        LayYears();
        LayFilters();
    }

    private void LayYears()
    {
        Empty(_years);
        MemoryFilter filter = _choice!.Filter;
        _years.AddChild(Button(Line.Of("memories/greatest"), _choice.Span == MemorySpan.Greatest, _view!.Greatest.Any(filter.Lets), () => _choose(_choice with { Span = MemorySpan.Greatest })));
        _years.AddChild(Button(Line.Of("memories/all-years"), _choice.Span == MemorySpan.Life, _view.All.Any(filter.Lets), () => _choose(_choice with { Span = MemorySpan.Life })));
        bool hasMore = _view.Years.Count > YearsInSight;
        if (hasMore) _years.AddChild(new SignButton(_kit, "arrow", Line.Of("memories/earlier"), () => Move(-YearsInSight), 44) { WhyNot = _firstYear > _view.Years[0] ? [] : [Line.Of("memories/nothing")] });
        HashSet<int> lived = [.. _view.Those(filter).Select(memory => memory.Year)];
        foreach (int year in _view.Years.Where(year => year >= _firstYear && year < _firstYear + YearsInSight))
            _years.AddChild(Button(Line.Of("memories/year", ("year", Amount.Of(year))), _choice.Span == MemorySpan.Year && _choice.Year == year, lived.Contains(year), () => _choose(_choice with { Span = MemorySpan.Year, Year = year })));
        if (hasMore) _years.AddChild(new SignButton(_kit, "arrow", Line.Of("memories/later"), () => Move(YearsInSight), 44) { IsMirrored = true, WhyNot = _firstYear + YearsInSight <= _view.Years[^1] ? [] : [Line.Of("memories/nothing")] });
    }

    private void Move(int by)
    {
        _firstYear = Math.Clamp(_firstYear + by, _view!.Years[0], Math.Max(_view.Years[0], _view.Years[^1] - YearsInSight + 1));
        LayYears();
    }

    private void LayFilters()
    {
        Empty(_filters);
        MemoryFilter filter = _choice!.Filter;
        _filters.AddChild(Button(filter.Group is { } group ? NameOf(group) : Line.Of("memories/kind"), filter.Group is not null, true, () => Open(Groups())));
        _filters.AddChild(Button(filter.With is { } who ? Line.Of("report/who", ("who", new Somebody(who))) : Line.Of("memories/person"), filter.With is not null, true, OpenPeople, filter.With is { } seen ? FaceOf(_view!.All.SelectMany(memory => memory.With).First(one => one.Unit == seen)) : null));
        _filters.AddChild(Button(filter.From is { } from ? Up(from) : Line.Of("memories/rarity"), filter.From is not null, true, () => Open(Rarities()), filter.From is { } low ? ColourOf(low) : null));
        if (filter != MemoryFilter.Nothing) _filters.AddChild(Button(Line.Of("memories/clear"), false, true, () => _choose(_choice with { Filter = MemoryFilter.Nothing })));
        int many = InSpan(filter).Count();
        _filters.AddChild(new Words(_kit, many == 1 ? Line.Of("memories/count-one") : Line.Of("memories/count", ("many", Amount.Of(many))), TextSize.Plain) { Align = HorizontalAlignment.Right, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill });
    }

    private IEnumerable<MemoryView> InSpan(MemoryFilter filter) => _choice!.Span switch
    {
        MemorySpan.Greatest => _view!.Greatest.Where(filter.Lets),
        MemorySpan.Life => _view!.Those(filter),
        _ => _view!.Those(filter, _choice.Year),
    };

    private IEnumerable<Control> Groups() => Enum.GetValues<MemoryGroup>().Select(group => Choice(NameOf(group), _choice!.Filter with { Group = _choice.Filter.Group == group ? null : group }, _choice.Filter.Group == group)).OfType<Control>();

    private IEnumerable<Control> People() => InSpan(_choice!.Filter with { With = null }).SelectMany(memory => memory.With).GroupBy(who => who.Unit).OrderByDescending(who => who.Count())
        .Select(who => Choice(Line.Of("report/who", ("who", new Somebody(who.Key))), _choice.Filter with { With = _choice.Filter.With == who.Key ? null : who.Key }, _choice.Filter.With == who.Key, () => FaceOf(who.First()))).OfType<Control>();

    private IEnumerable<Control> Rarities() => Enum.GetValues<MemoryRarity>().Skip(1).Select(rarity => Choice(Up(rarity), _choice!.Filter with { From = _choice.Filter.From == rarity ? null : rarity }, _choice.Filter.From == rarity, () => ColourOf(rarity))).OfType<Control>();

    /// <summary>None: it brings nothing, so it isn't offered.</summary>
    private Toggle? Choice(Line name, MemoryFilter then, bool isOn, Func<Control>? before = null)
    {
        int many = InSpan(isOn ? _choice!.Filter : then).Count();
        return many == 0 ? null : new Toggle(_kit, null, Line.Of("memories/choice", ("name", name), ("many", Amount.Of(many))), () => { Close(); _choose(_choice! with { Filter = then }); }) { HasName = true, Before = before?.Invoke(), IsOn = isOn, SizeFlagsHorizontal = SizeFlags.ExpandFill };
    }

    private Toggle Button(Line name, bool isOn, bool hasAny, Action does, Control? before = null) => new(_kit, null, name, () => { Close(); does(); }) { HasName = true, HasEdge = true, Before = before, IsOn = isOn, Modulate = hasAny ? Colors.White : Colors.White with { A = Pale } };

    public void OpenPeople() => Open(People());

    private PictureBox FaceOf(CastView who) => new(_kit, $"people/{who.Look}/face-1", fills: true);

    private static ColorRect ColourOf(MemoryRarity rarity) => new() { Color = MemoryFrame.ColourOf(rarity), MouseFilter = MouseFilterEnum.Ignore };

    private void Open(IEnumerable<Control> choices) => _menu = Choices.Open(_over, choices, Close);

    private void Close()
    {
        _menu?.QueueFree();
        _menu = null;
    }

    private static void Empty(HBoxContainer row)
    {
        foreach (Node gone in row.GetChildren()) gone.QueueFree();
    }

    private static Line Up(MemoryRarity from) => from == MemoryRarity.Mythic ? NameOf(from) : Line.Of("memories/from", ("rarity", NameOf(from)));

    private static Line NameOf(MemoryGroup group) => group switch
    {
        MemoryGroup.ComingAndGoing => Line.Of("memories/group/coming-and-going"),
        MemoryGroup.Quests => Line.Of("memories/group/quests"),
        MemoryGroup.Wounds => Line.Of("memories/group/wounds"),
        MemoryGroup.BetweenPeople => Line.Of("memories/group/between-people"),
        MemoryGroup.GrowthAndFame => Line.Of("memories/group/growth-and-fame"),
        MemoryGroup.Work => Line.Of("memories/group/work"),
        MemoryGroup.Events => Line.Of("memories/group/events"),
        _ => Line.Of("memories/group/in-words"),
    };

    private static Line NameOf(MemoryRarity rarity) => rarity switch
    {
        MemoryRarity.Common => Line.Of("memories/rarity/common"),
        MemoryRarity.Uncommon => Line.Of("memories/rarity/uncommon"),
        MemoryRarity.Rare => Line.Of("memories/rarity/rare"),
        MemoryRarity.Epic => Line.Of("memories/rarity/epic"),
        MemoryRarity.Legendary => Line.Of("memories/rarity/legendary"),
        _ => Line.Of("memories/rarity/mythic"),
    };
}
