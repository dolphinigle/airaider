using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper.Retired;
using Misfits.Views;

namespace Misfits.Game.People.Letters;

/// <summary>What can be done with somebody's letter.</summary>
internal sealed record LetterDoes(Action<LetterView> Rehires, Action<LetterView> Cuts, Action<LetterView> ShowsMemories);

/// <summary>The letter that is picked, open at the right: all of it, and what can be done with whoever wrote it.</summary>
internal sealed partial class OpenedLetter : Control
{
    public const float Wide = 640;
    private const float Edge = 14, Foot = 138, ButtonsHigh = 58, Gap = 10;
    private readonly KitTools _kit;
    private readonly LetterDoes _does;
    private readonly LongSheet _sheet = new();
    private readonly Words _takes;
    private readonly HBoxContainer _buttons = new() { Alignment = BoxContainer.AlignmentMode.Center };
    private LetterView? _letter;
    private LetterText? _text;

    public OpenedLetter(KitTools kit, LetterDoes does)
    {
        (_kit, _does) = (kit, does);
        _takes = new("", TextSize.Small, Weight.Bold) { Wraps = true, Align = HorizontalAlignment.Center };
        _buttons.AddThemeConstantOverride("separation", (int)Gap);
        foreach (Control part in new Control[] { _sheet, _takes, _buttons }) AddChild(part);
        Resized += Lay;
    }

    /// <param name="text">None: it is still looked up.</param>
    /// <param name="mood">So many weeks somebody who is called back misses it.</param>
    public void Show(LetterView letter, LetterText? text, int mood)
    {
        bool isOther = letter.Who != _letter?.Who || letter.Life != _letter.Life || text != _text;
        (_letter, _text) = (letter, text);
        _takes.Text = _kit.Book.Say(letter.Comes ? Line.Of("mail-room/comes-back") : Line.Of("mail-room/takes", ("weeks", Amount.Of(mood))));
        foreach (Node old in _buttons.GetChildren()) old.QueueFree();
        _buttons.AddChild(new WordButton(_kit, Line.Of(letter.Comes ? "mail-room/take-back" : "mail-room/rehire"), () => _does.Rehires(letter), letter.Comes ? Deed.Plain : Deed.Main) { WhyNot = letter.WhyNot is { } why ? [why] : [] });
        _buttons.AddChild(new WordButton(_kit, Line.Of("mail-room/memories"), () => _does.ShowsMemories(letter)));
        if (letter.Cuts is not null) _buttons.AddChild(new WordButton(_kit, Line.Of("mail-room/cut"), () => _does.Cuts(letter), Deed.Loss));
        ShareTheWidth();
        if (isOther) Fill();
    }

    public override void _Ready() => Lay();

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Sunk);

    private void Lay()
    {
        if (Size.X <= 0) return;
        (_sheet.Position, _sheet.Size) = (new(Edge, Edge), new(Size.X - Edge - 6, Size.Y - Foot - Edge));
        (_takes.Position, _takes.Size) = (new(Edge, Size.Y - Foot + Gap), new(Size.X - 2 * Edge, 48));
        (_buttons.Position, _buttons.Size) = (new(Edge, Size.Y - ButtonsHigh - Gap), new(Size.X - 2 * Edge, ButtonsHigh));
        Fill();
    }

    /// <summary>In a long language the words of the buttons get smaller together, rather than one of them leaving the page.</summary>
    private void ShareTheWidth()
    {
        Control[] all = [.. _buttons.GetChildren().OfType<WordButton>().Where(button => !button.IsQueuedForDeletion())];
        float free = Wide - 2 * Edge - (all.Length - 1) * Gap, asked = all.Sum(button => button.CustomMinimumSize.X);
        if (asked <= free) return;
        foreach (Control button in all) button.CustomMinimumSize = new(button.CustomMinimumSize.X * free / asked, button.CustomMinimumSize.Y);
    }

    private void Fill()
    {
        if (_letter is not { } letter || Size.X <= 0) return;
        _sheet.Show([new LetterPart(_kit, letter.Who, letter.Life, _text, LongSheet.WideIn(_sheet.Size.X), TextSize.Plain, new LetterFacts(_kit, letter.Who))]);
    }
}

/// <summary>What they can do and are like, between the picture of a letter and its words.</summary>
internal sealed partial class LetterFacts : PersonPaper
{
    public const float High = 252;

    public LetterFacts(KitTools kit, PersonView who) : base(kit, new Control { MouseFilter = MouseFilterEnum.Ignore }, _ => { })
    {
        (FocusMode, MouseDefaultCursorShape, MouseFilter) = (FocusModeEnum.None, CursorShape.Arrow, MouseFilterEnum.Pass);
        StripPlace = new();
        Show(who, SortBy.Level, isPicked: false);
    }

    public override void _GuiInput(InputEvent happened) { }

    protected override void Lay(PersonView person)
    {
        Over.Disc(LevelOf(person), new(24, 22), 21);
        Under.Stars(new(56, 10), 24, person.Star);
        Facts(person, new(0, 50, Size.X, Size.Y - 50));
    }
}
