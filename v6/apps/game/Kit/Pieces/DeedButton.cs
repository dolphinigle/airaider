using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A button of two lines: what it does, and what comes of it with its sign: a price, some weeks. Beside a large sign the deed stands on top, without one under it. It can be filled anew.</summary>
public sealed partial class DeedButton : Pressable
{
    /// <param name="Sign">Large before the words. None: the two lines stand in the middle.</param>
    /// <param name="Small">The sign of its second line.</param>
    /// <param name="IsSet">It was pressed and holds: a tick, and yellow.</param>
    public sealed record Says(Line Deed, string? Sign, string? Small, Line? Second, Deed Look, bool IsSet = false);

    private readonly Words _first = new("", TextSize.Strong, Weight.Bold) { GivesWay = true }, _second = new("", TextSize.Plain, Weight.Bold) { GivesWay = true };
    private readonly Icon _sign, _small;
    private Says? _says;

    public DeedButton(KitTools kit, Action does) : base(kit, does)
    {
        _sign = Icon.OfPicture(kit, "icons/buttons/do", null, default);
        _small = Icon.OfPicture(kit, "icons/buttons/do", null, default);
        foreach (Control part in new Control[] { _first, _second, _sign, _small }) AddChild(part);
        Resized += Changed;
    }

    protected override string PressSound => _says?.Look == Deed.Plain ? "click" : "confirm";

    public void Show(Says says, Line? whyNot)
    {
        _says = says;
        (_first.Text, _second.Text) = (Kit.Book.Say(says.Deed), says.Second is { } second ? Kit.Book.Say(second) : "");
        if (says.Sign is not null) _sign.Key = "icons/" + says.Sign;
        if (says.Small is not null) _small.Key = "icons/" + says.Small;
        WhyNot = whyNot is null ? [] : [whyNot];
    }

    public override void _Ready() => Changed();

    public override void _Draw()
    {
        if (_says is null) return;
        Rect2 box = new(Vector2.Zero, Size);
        Drawn.Of("button-long").Print(this, box, Look(), height: Math.Min(Size.Y, (float)ButtonSize.Large));
        DrawFocus(box.Grow(-3));
    }

    protected override void Changed()
    {
        QueueRedraw();
        if (_says is not { } says || Size.X <= 0 || _sign is null) return;
        // Side: the drawn rim is wider at its ends.
        const float Edge = 12, Side = 20, Gap = 6;
        bool hasSign = says.Sign is not null, hasSecond = says.Second is not null, isGrey = State == PressState.Impossible;
        (_sign.Visible, _small.Visible, _second.Visible, _sign.IsGrey, _small.IsGrey) = (hasSign, hasSecond && says.Small is not null, hasSecond, isGrey, isGrey);
        _first.Ink = _second.Ink = Look().Words;
        // In a row the price is what counts, and the word may be small.
        (_first.Letters, _second.Letters) = hasSign || !hasSecond ? (TextSize.Strong, TextSize.Plain) : (TextSize.Small, TextSize.Strong);
        float sign = hasSign ? Size.Y - 2 * Edge : 0, left = hasSign ? Edge + sign + Gap : Side, wide = Size.X - left - Side, line = (Size.Y - 2 * Edge) / 2, small = _small.Visible ? line * .95f : 0;
        (_sign.Position, _sign.Size) = (new(Edge, Edge), new(sign, sign));
        // Words that find no room in a narrow one are set smaller before they are cut.
        if (Words.WidthOf(_second.Text, _second.Letters, Weight.Bold) > wide - small - Gap) _second.Letters = TextSize.Small;
        float first = Math.Min(wide, Words.WidthOf(_first.Text, _first.Letters, Weight.Bold) + 1), second = Math.Min(wide - small - Gap, Words.WidthOf(_second.Text, _second.Letters, Weight.Bold) + 1);
        float top = hasSign ? Edge + line : Edge, under = !hasSecond ? (Size.Y - line) / 2 : hasSign ? Edge : Edge + line;
        (_first.Position, _first.Size) = (new(hasSign ? left : left + (wide - first) / 2, under), new(first, line));
        float from = hasSign ? left : left + (wide - second - small - Gap) / 2;
        (_small.Position, _small.Size) = (new(from, top), new(small, small));
        (_second.Position, _second.Size) = (new(from + (small > 0 ? small + Gap : 0), top), new(second, line));
    }

    private Print Look() => _says!.IsSet && State is PressState.Rest or PressState.Under ? Colours.Rest with { Ground = Colours.PickedCard } : WordButton.LookOf(_says.Look, State);
}
