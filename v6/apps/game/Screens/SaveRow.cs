using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Session;

namespace Misfits.Game.Screens;

/// <summary>One save in the list: its name, when, which week, and what can be done with it.</summary>
internal sealed partial class SaveRow : PanelContainer
{
    private readonly KitTools _kit;
    private readonly TimeProvider _clock;
    private readonly Words _title, _when, _week;
    private readonly Control _auto, _delete;
    private FoundSave? _save;

    public SaveRow(KitTools kit, TimeProvider clock, Line deed, Action<FoundSave> does, Action<FoundSave> deletes)
    {
        (_kit, _clock) = (kit, clock);
        AddThemeStyleboxOverride("panel", Sheet.LookOf(SheetKind.Card));
        HBoxContainer across = new();
        across.AddThemeConstantOverride("separation", 18);
        VBoxContainer says = new() { SizeFlagsHorizontal = SizeFlags.ExpandFill, SizeFlagsVertical = SizeFlags.ShrinkCenter };
        says.AddThemeConstantOverride("separation", 0);
        _title = new("", TextSize.Strong, Weight.Heavy) { GivesWay = true };
        says.AddChild(_title);
        says.AddChild(_when = new("", TextSize.Small) { Ink = Colours.Faint, GivesWay = true });
        says.AddChild(_week = new("", TextSize.Plain, Weight.Bold) { GivesWay = true });
        across.AddChild(says);
        across.AddChild(_auto = new Badge(kit, Line.Of("saves/autosave")));
        across.AddChild(new WordButton(kit, deed, () => does(_save!), Deed.Main, ButtonSize.Small) { SizeFlagsVertical = SizeFlags.ShrinkCenter });
        across.AddChild(_delete = SignButton.WithIcon(kit, "buttons/delete", Line.Of("saves/delete"), () => deletes(_save!), 44));
        AddChild(across);
    }

    public void Show(FoundSave save)
    {
        _save = save;
        Phrasebook book = _kit.Book;
        _title.Text = save.About is { } about ? about.Title : book.Say(Line.Of("saves/broken"));
        _when.Text = save.About is { } then ? book.Say(SaveDate.Of(then.SavedAt, _clock)) : Path.GetFileName(save.Path);
        _week.Text = save.About is { } week ? book.Say(Line.Of("saves/week", ("week", Amount.Of(week.Game.Week)))) : "";
        _auto.Visible = save.About is { Kind: not SaveKind.Own };
        // An automatic one stays (E-0703); the row keeps its shape, so that the buttons stand under each other.
        _delete.Modulate = _auto.Visible ? Colors.Transparent : Colors.White;
        _delete.ProcessMode = _auto.Visible ? ProcessModeEnum.Disabled : ProcessModeEnum.Inherit;
        _delete.MouseFilter = _auto.Visible ? MouseFilterEnum.Ignore : MouseFilterEnum.Stop;
        _delete.FocusMode = _auto.Visible ? FocusModeEnum.None : FocusModeEnum.All;
    }
}
