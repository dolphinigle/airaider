using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Gallery;

/// <summary>Every piece of the Kit in every state, on one page.</summary>
internal sealed partial class AllPieces : MarginContainer
{
    private const int Around = 32, Between = 14;
    private readonly KitTools _kit;

    /// <param name="isButtons">There is too much for one page: the buttons have their own.</param>
    public AllPieces(KitTools kit, bool isButtons)
    {
        _kit = kit;
        foreach (string side in new[] { "margin_left", "margin_right", "margin_top", "margin_bottom" }) AddThemeConstantOverride(side, Around);
        HBoxContainer columns = new();
        columns.AddThemeConstantOverride("separation", 40);
        if (isButtons)
        {
            columns.AddChild(Down(Buttons()));
            columns.AddChild(Down([Tabs(), .. Pictures()]));
        }
        else
        {
            columns.AddChild(Down([.. Settings(), .. Reasons(), List(60), List(0)]));
            columns.AddChild(Down([.. Writing(), .. Numbers()]));
        }
        AddChild(columns);
    }

    private IEnumerable<Control> Buttons()
    {
        foreach ((PressState state, Line name) in new[]
        {
            (PressState.Rest, Line.Of("gallery/state/rest")), (PressState.Under, Line.Of("gallery/state/under")), (PressState.Pressed, Line.Of("gallery/state/pressed")),
            (PressState.Impossible, Line.Of("gallery/state/impossible")), (PressState.Working, Line.Of("gallery/state/working")),
        })
        {
            yield return new Words(_kit, name, TextSize.Small) { Ink = Colours.Faint };
            yield return Across(
                new WordButton(_kit, Line.Of("gallery/button/plain"), () => { }) { Shown = state },
                new WordButton(_kit, Line.Of("gallery/button/main"), () => { }, Deed.Main) { Shown = state },
                new WordButton(_kit, Line.Of("gallery/button/loss"), () => { }, Deed.Loss) { Shown = state },
                new SignButton(_kit, "cross", Line.Of("kit/close"), () => { }) { Shown = state });
        }
        yield return Across(
            new WordButton(_kit, Line.Of("gallery/button/main"), () => { }, icon: "buttons/make-a-thrall"),
            new WordButton(_kit, Line.Of("gallery/button/build"), () => { }, Deed.Main, price: ("company-numbers/gold", Amount.Of(240))),
            SignButton.WithIcon(_kit, "buttons/delete", Line.Of("saves/delete"), () => { }));
        yield return new WordButton(_kit, Line.Of("gallery/button/long"), () => { }, size: ButtonSize.Large);
        yield return Across(
            new WordButton(_kit, Line.Of("gallery/button/plain"), () => { }, size: ButtonSize.Small),
            new WordButton(_kit, Line.Of("gallery/button/long"), () => { }, size: ButtonSize.Small) { CustomMinimumSize = new(240, (float)ButtonSize.Small) });
        yield return Across([.. new[]
        {
            ("arrow", Line.Of("kit/back")), ("plus", Line.Of("gallery/sign/more")), ("minus", Line.Of("gallery/sign/less")), ("tick", Line.Of("gallery/sign/yes")),
            ("sort", Line.Of("gallery/sign/sort")), ("funnel", Line.Of("gallery/sign/filter")), ("glass", Line.Of("gallery/sign/search")),
        }.Select(sign => new SignButton(_kit, sign.Item1, sign.Item2, () => { }))]);
    }

    private IEnumerable<Control> Pictures()
    {
        Line gold = Line.Of("gallery/icon/gold");
        yield return Across(
            new Icon(_kit, "company-numbers/gold", gold, IconSize.Small), new Icon(_kit, "company-numbers/gold", gold), new Icon(_kit, "company-numbers/gold", gold, IconSize.Large),
            new Icon(_kit, "company-numbers/gold", gold, IconSize.Huge), new Icon(_kit, "company-numbers/gold", gold, IconSize.Huge) { IsGrey = true }, new Working(_kit, isWholePage: true));
        yield return Across(new WoodenBoard(_kit, Line.Of("gallery/button/week"), () => { }), new WoodenBoard(_kit, Line.Of("gallery/button/week"), () => { }) { Shown = PressState.Impossible });
    }

    private Tabs Tabs() => new(_kit,
        [new(Line.Of("gallery/tab/work")), new(Line.Of("gallery/tab/people"), 3), new(Line.Of("gallery/tab/upgrades")) { WhyNot = [Line.Of("gallery/why/nobody")] }], 0, _ => { });

    private IEnumerable<Control> Settings()
    {
        yield return Across(new Switch(_kit, true, _ => { }), new Switch(_kit, false, _ => { }), new Switch(_kit, false, _ => { }) { Shown = PressState.Impossible });
        yield return new LevelSlider(70, _ => { });
        yield return new Stepper(_kit, [Line.Of("gallery/choice/easy"), Line.Of("gallery/choice/normal"), Line.Of("gallery/choice/hard")], 1, _ => { });
        yield return new Field(_kit.Book.Say(Line.Of("gallery/words/sizes")), 40);
    }

    private IEnumerable<Control> Reasons()
    {
        Seq<Line> reasons = [Line.Of("gallery/why/nobody"), Line.Of("gallery/why/gold")];
        yield return new WhyList(_kit, reasons);
        yield return new Badge(_kit, Line.Of("saves/autosave")) { SizeFlagsHorizontal = SizeFlags.ShrinkBegin };
        Sheet card = new(SheetKind.Card), plate = new(SheetKind.Plate);
        card.Inside.AddChild(new Words(_kit, Line.Of("gallery/words/flavor"), TextSize.Small) { Wraps = true, IsSlanted = true, Ink = Colours.Faint });
        plate.Inside.AddChild(new Words(_kit, Line.Of("gallery/words/flavor"), TextSize.Small) { Wraps = true, Ink = Colours.OnDark });
        yield return card;
        yield return plate;
    }

    private IEnumerable<Control> Writing()
    {
        foreach (TextSize size in Enum.GetValues<TextSize>().Order()) yield return new Words(_kit, Line.Of("gallery/words/sizes"), size, size > TextSize.Strong ? Weight.Heavy : Weight.Plain) { GivesWay = true };
        // A name too long for its place: smaller, then in two lines, never cut.
        foreach (float wide in new[] { 420f, 260f })
        {
            Sheet narrow = new(SheetKind.Card) { SizeFlagsHorizontal = SizeFlags.ShrinkBegin };
            narrow.Inside.AddChild(new Words(_kit, Line.Of("gallery/words/long-name"), TextSize.Plain, Weight.Bold) { GivesWay = true, CustomMinimumSize = new(wide, 0) });
            yield return narrow;
        }
    }

    private static IEnumerable<Control> Numbers()
    {
        yield return Across(new NumberText(Amount.Of(1240)), new NumberText(new(920)).WithChange(new(310)), new NumberText(new(40)).WithChange(new(-250)));
        yield return Across(new NumberText(Amount.Of(12), TextSize.Heading).Becoming(Amount.Of(15), isWorse: false), new NumberText(Amount.Of(9), TextSize.Heading).Becoming(Amount.Of(4), isWorse: true));
    }

    private ScrollList List(int rows)
    {
        ScrollList list = new(_kit, 44, () => new Words("", TextSize.Plain, Weight.Bold), (row, at) => ((Words)row).Text = _kit.Book.Say(Line.Of("gallery/row", ("number", Amount.Of(at + 1)))), Line.Of("gallery/empty"))
        { CustomMinimumSize = new(0, rows > 0 ? 170 : 50), SizeFlagsVertical = SizeFlags.ShrinkBegin };
        list.Show(rows, rows > 0 ? 300 : 0);
        return list;
    }

    private static VBoxContainer Down(IEnumerable<Control> pieces)
    {
        VBoxContainer column = new() { SizeFlagsHorizontal = SizeFlags.ExpandFill };
        column.AddThemeConstantOverride("separation", Between);
        foreach (Control piece in pieces) column.AddChild(piece);
        return column;
    }

    private static HBoxContainer Across(params Control[] pieces)
    {
        HBoxContainer row = new();
        row.AddThemeConstantOverride("separation", Between);
        foreach (Control piece in pieces) row.AddChild(piece);
        return row;
    }
}
