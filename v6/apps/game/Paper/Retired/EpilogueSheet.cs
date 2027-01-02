using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.People.Memories;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Paper.Retired;

/// <summary>
/// What became of somebody who retired, one tall sheet over whatever is open (screens/epilogue-1-letter, epilogue-2-card-and-memories): their letter, their whole card
/// as on the day they left (point 4228), and what they lived through with us.
/// </summary>
internal sealed partial class EpilogueSheet : Control
{
    public const float Wide = 1460, High = 1080;
    private const float Edge = 72, Button = 60, Between = 34, Heading = 60;
    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly PaperTools _tools;
    private readonly Id<Unit> _who;
    private readonly LongSheet _all = new();
    private PersonPageView? _page;
    private NewLifeView? _life;
    private Task<LetterText?>? _coming;

    public EpilogueSheet(KitTools kit, OpenThings open, PaperTools tools, Id<Unit> who, Action closes)
    {
        (_kit, _open, _tools, _who, CustomMinimumSize, Size) = (kit, open, tools, who, new(Wide, High), new(Wide, High));
        (_all.Position, _all.Size) = (new(Edge, 0), new(Wide - Edge - 10, High));
        AddChild(_all);
        AddChild(new SignButton(kit, "cross", Line.Of("kit/close"), closes, Button) { Position = new(6, 14), Size = new(Button, Button) });
    }

    /// <summary>How far down it is opened, in hundredths. Only the gallery asks for it.</summary>
    internal float StartsAt { get; init; }

    /// <summary>It is opened at what they lived through.</summary>
    public bool IsAtMemories { get; init; }

    /// <summary>All of it is there.</summary>
    internal bool IsThere => _all.Whole > 0;

    public override void _Ready()
    {
        if (_tools.Game() is not { } game) return;
        (_page, _life) = (game.PersonPage(_who), game.NewLifeOf(_who));
        // It lies on the disk.
        _coming = Task.Run(_tools.Letters.LetterFor(game, _who));
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    public override void _Process(double delta)
    {
        if (_coming is not { IsCompleted: true } come || _page is not { } page || _life is not { } life || _tools.Game() is not { } game) return;
        _coming = null;
        // What can't be read is the fault of a broken file, and is seen where every fault is.
        LetterText? letter = come.GetAwaiter().GetResult();
        float wide = OwnPaper.WithoutRight;
        OwnPaper card = new(_kit, _kit.Asks) { Size = new(wide, OwnPaper.SplashHigh) };
        card.Show(page, page.Epithet is { } epithet ? _kit.Book.Said(epithet) : null, page.Attack is null ? null : _tools.People.AttackNameOf(game, _who));
        Words story = new(_tools.People.StoryOf(game, _who)?.Says ?? "", TextSize.Small) { Wraps = true, Ink = Colours.Faint, Position = new(OwnPaper.Left, 700), Size = new(OwnPaper.MiddleWide, 220) };
        card.AddChild(story);
        MemoriesPart memories = new(_kit, _open, _tools) { Around = _all, Size = new(wide, High - Between - Heading) };
        Words heading = new(_kit, Line.Of("mail-room/time-with-us", ("who", page.Who.Name)), TextSize.Title, Weight.Heavy) { GivesWay = true, Size = new(wide, Heading) };
        _all.Show([Gap(), new LetterPart(_kit, page.Who, life, letter, wide), Gap(), card, Gap(), heading, memories]);
        // What is common is left out: a life is long.
        memories.Show(_who, new(MemorySpan.Life, game.YearNow(), new(From: Retirement.MemoryRarity.Uncommon)));
        _all.ScrollTo(IsAtMemories ? _all.Whole : StartsAt / 100 * _all.Whole);

        static Control Gap() => new() { Size = new(1, Between), MouseFilter = MouseFilterEnum.Ignore };
    }
}
