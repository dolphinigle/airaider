using Godot;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fortune.Stays;

/// <summary>Everybody who waits, recruits and captives together, with filters that say how many there are of each. All who are shown can be turned away at once.</summary>
internal sealed partial class NewcomerList : VBoxContainer
{
    private const int MostStars = 5;
    private readonly KitTools _kit;
    private readonly Action<Id<Unit>> _picks;
    private readonly Action<Command> _does;
    private readonly HFlowContainer _filters = new();
    private readonly Control _below = new() { SizeFlagsVertical = SizeFlags.ExpandFill, SizeFlagsHorizontal = SizeFlags.ExpandFill };
    private readonly HBoxContainer _deeds = new() { Alignment = BoxContainer.AlignmentMode.End };
    private readonly ScrollList _rows;
    private Seq<NewcomerView> _all = [], _shown = [];
    private NewcomersBy _by = NewcomersBy.Everybody;
    private Control? _menu;

    public NewcomerList(KitTools kit, Action<Id<Unit>> picks, Action<Command> does)
    {
        (_kit, _picks, _does) = (kit, picks, does);
        AddThemeConstantOverride("separation", 10);
        _filters.AddThemeConstantOverride("h_separation", 6);
        _filters.AddThemeConstantOverride("v_separation", 6);
        _rows = new(kit, NewcomerRow.High, () => new NewcomerRow(kit, person => Pick(person.Unit)), (row, at) => ((NewcomerRow)row).Show(_shown[at], _shown[at].Who.Unit == Picked?.Who.Unit), Line.Of("people/nobody")) { Gap = 8 };
        _rows.SetAnchorsPreset(LayoutPreset.FullRect);
        _below.AddChild(_rows);
        foreach (Control part in new Control[] { _filters, _below, _deeds }) AddChild(part);
    }

    /// <summary>Who stands large beside it.</summary>
    public NewcomerView? Picked { get; private set; }

    public void Show(Seq<NewcomerView> all)
    {
        // Whoever was picked is taken in or gone: the next below takes their place.
        int was = Picked is null ? 0 : Math.Max(0, IndexOf(Picked.Who.Unit));
        (_all, _shown) = (all, all.By(_by));
        Picked = _all.FirstOrDefault(one => one.Who.Unit == Picked?.Who.Unit) ?? (_shown.Count > 0 ? _shown[Math.Min(was, _shown.Count - 1)] : _all.FirstOrDefault());
        Fill();
    }

    private int IndexOf(Id<Unit> unit) => _shown.Index().FirstOrDefault(one => one.Item.Who.Unit == unit, (-1, null!)).Index;

    internal void Pick(Id<Unit> unit)
    {
        if (unit == Picked?.Who.Unit) return;
        Picked = _all.First(one => one.Who.Unit == unit);
        Fill();
        _picks(unit);
    }

    private void Become(NewcomersBy by)
    {
        CloseMenu();
        (_by, _shown) = (by, _all.By(by));
        bool isOther = _shown.Count > 0 && IndexOf(Picked!.Who.Unit) < 0;
        if (isOther) Picked = _shown[0];
        Fill();
        if (isOther) _picks(Picked!.Who.Unit);
    }

    private void Fill()
    {
        _rows.Show(_shown.Count);
        foreach (Node old in _filters.GetChildren().Concat(_deeds.GetChildren())) old.QueueFree();
        for (int star = MostStars; star >= 1; star--)
        {
            int own = star, many = _all.Count(one => one.Who.Star.Whole == own);
            _filters.AddChild(new CountFilter(_kit, [CountFilter.Word($"{own}"), CountFilter.Star()], many, _by.Stars.Contains(own), () => Become(_by.Turned(own))));
        }
        Filter(Signs.Is + "merc", Line.Of("fortune/stays/recruits"), _by.Kind == Units.Standing.Merc, _all.Count(one => one.IsRecruit), () => Become(_by.Turned(Units.Standing.Merc)));
        Filter(Signs.Is + "captive", Line.Of("fortune/stays/captives"), _by.Kind == Units.Standing.Captive, _all.Count(one => !one.IsRecruit), () => Become(_by.Turned(Units.Standing.Captive)));
        if (_by.Skill is { } skill) Filter(Signs.Of(skill), null, isOn: true, null, OpenSkills);
        else Filter(null, Line.Of("fortune/stays/skill"), isOn: false, null, OpenSkills);
        int leaving = _all.Count(one => one.IsLeaving);
        if (leaving > 0 || _by.OnlyLeaving) Filter(null, Line.Of("fortune/stays/leaving"), _by.OnlyLeaving, leaving, () => Become(_by with { OnlyLeaving = !_by.OnlyLeaving }));
        LayDeeds();
    }

    /// <summary>Only among those who were filtered: by one press nobody turns everybody away.</summary>
    private void LayDeeds()
    {
        if (_by == NewcomersBy.Everybody || _by is { Stars.Count: 0, Kind: null, Skill: null, OnlyLeaving: false }) return;
        Seq<Id<Unit>> stay = [.. _shown.Where(one => !one.IsLeaving).Select(one => one.Who.Unit)], leave = [.. _shown.Where(one => one.IsLeaving).Select(one => one.Who.Unit)];
        if (leave.Count > 0) _deeds.AddChild(new WordButton(_kit, Line.Of("fortune/stays/undo-all", ("many", Amount.Of(leave.Count))), () => _does(new UndoTurnAway(leave)), size: ButtonSize.Small));
        if (stay.Count > 0) _deeds.AddChild(new WordButton(_kit, Line.Of("fortune/stays/dismiss-all", ("many", Amount.Of(stay.Count))), () => _does(new TurnAway(stay)), size: ButtonSize.Small, icon: "buttons/dismiss"));
    }

    private void Filter(string? sign, Line? name, bool isOn, int? many, Action does)
    {
        List<(Control, Vector2)> parts = [];
        if (sign is not null) parts.Add(CountFilter.Sign(_kit, sign));
        if (name is not null) parts.Add(CountFilter.Word(_kit.Book.Say(name)));
        _filters.AddChild(new CountFilter(_kit, parts, many, isOn, does));
    }

    private void OpenSkills()
    {
        bool wasOpen = _menu is not null;
        CloseMenu();
        if (wasOpen) return;
        IEnumerable<Key<Skill>> all = _all.SelectMany(one => one.Who.Skills).Select(skill => skill.Skill).Distinct().OrderBy(skill => skill.Name, StringComparer.Ordinal);
        _menu = Choices.Open(_below, all.Select(skill => new Toggle(_kit, Signs.Of(skill), Line.Of($"units/skills/{skill}/name"), () => Become(_by with { Skill = _by.Skill == skill ? null : skill })) { IsOn = _by.Skill == skill }), CloseMenu);
    }

    private void CloseMenu()
    {
        _menu?.QueueFree();
        _menu = null;
    }
}
