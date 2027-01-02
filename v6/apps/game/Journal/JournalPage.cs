using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Session;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Journal;

/// <summary>What the book reads, and what it tells the game.</summary>
/// <param name="IsOpen">A chapter opens with a building; none: the map.</param>
/// <param name="Keeps">Where it is open now.</param>
/// <param name="LooksAt">The names under which it stays that the player has looked at something.</param>
internal sealed record JournalBook(Reading Reading, Profile Profile, JournalWords Words, Func<JournalChapter?, bool> IsOpen, Action<JournalAt> Keeps, Action<Seq<string>> LooksAt);

/// <summary>
/// The Journal (concept-art.md, "The journal with the map and all collections"): a book of all that was ever found, in every game. The bookmarks at the left open its
/// chapters; the left page has a chapter's contents, then a section as pages of pictures; the right page the one thing that is picked. Back goes one level up.
/// </summary>
internal sealed partial class JournalPage : Control, IOpenPage
{
    private const float Wide = 1920, High = 1080, MarkTop = 74, MarkEach = 82, HeadHigh = 62, Newest = 188, FindWide = 62, Much = 186;
    // The calm paper of the drawn book (experiments/E-0805).
    private static readonly Rect2 Left = new(318, 52, 872, 872), Right = new(1246, 44, 588, 944), Both = new(318, 58, 1516, 880);
    private static readonly JournalChapter?[] Order =
    [
        null, JournalChapter.Enemies, JournalChapter.Places, JournalChapter.Curios, JournalChapter.Relics, JournalChapter.Events, JournalChapter.Goods, JournalChapter.Buildings, JournalChapter.People,
        JournalChapter.Traits, JournalChapter.Items,
    ];

    private readonly KitTools _kit;
    private readonly JournalBook _book;
    private readonly Dictionary<JournalChapter, ChapterFinds> _finds = [];
    private readonly Dictionary<JournalChapter, Task<JournalContents>> _reads;
    /// <summary>Laid out for 1920 x 1080, in the middle of whatever is there.</summary>
    private readonly Control _sheet = new() { Size = new(Wide, High), MouseFilter = MouseFilterEnum.Ignore };
    private readonly Control _page = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly List<Bookmark> _marks = [];
    private SeenLarge? _large;
    private JournalAt _at;
    private bool _isLaid;

    /// <summary>For the eye: the picture is over the screen from the first.</summary>
    public bool IsLargeAtOnce { get; init; }
    public bool IsLaid => _isLaid;

    /// <param name="at">Where it was open last.</param>
    public JournalPage(KitTools kit, JournalBook book, JournalAt at, Action closes)
    {
        (_kit, _book, _at) = (kit, book, at);
        // Thousands of entries: they are listed beside the game, while the book opens.
        _reads = Enum.GetValues<JournalChapter>().ToDictionary(chapter => chapter, chapter => Task.Run(() => book.Reading.Journal(chapter)));
        AddChild(_sheet);
        _sheet.AddChild(new PictureBox(kit, "journal/book", fills: true) { Size = new(Wide, High) });
        foreach ((int which, JournalChapter? chapter) in Order.Index())
        {
            Bookmark mark = new(kit, which, SignOf(chapter), JournalChapters.NameOf(chapter), () => Open(new(chapter))) { IsLocked = !book.IsOpen(chapter) };
            mark.Position = new(mark.Position.X, MarkTop + which * MarkEach);
            _marks.Add(mark);
            _sheet.AddChild(mark);
        }
        _sheet.AddChild(_page);
        _sheet.AddChild(new SignButton(kit, "cross", Line.Of("kit/close"), closes, 54) { Position = new(Wide - 62, 8), Size = new(54, 54) });
    }

    private ChapterFinds? Open() => _at.Chapter is { } chapter ? _finds.GetValueOrDefault(chapter) : null;

    public override void _Ready()
    {
        Resized += Place;
        Place();
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Dark);

    public void Show(FortPageView fort, Forecast? coming) { }

    public override void _Process(double delta)
    {
        // One chapter a frame: what of it is found.
        foreach ((JournalChapter chapter, Task<JournalContents> read) in _reads)
        {
            if (!read.IsCompleted || _finds.ContainsKey(chapter)) continue;
            _finds.Add(chapter, new(read.Result, _book.Profile));
            _marks[Array.IndexOf(Order, chapter)].New = _book.IsOpen(chapter) ? _finds[chapter].New : 0;
            break;
        }
        if (_at.Sought is not null) List();
        if (!_isLaid && (_at.Chapter is null || _at.Sought is not null || Open() is not null)) Lay();
    }

    public bool StepBack()
    {
        if (_large is not null)
        {
            _large.QueueFree();
            _large = null;
            return true;
        }
        if (Above() is not { } above) return false;
        Open(above);
        return true;
    }

    /// <summary>One level up in the open chapter, never to the one before. None: these are its contents.</summary>
    private JournalAt? Above() => _at switch
    {
        { Sought: not null } => _before ?? new(_at.Chapter),
        { IsNewest: true } => new(_at.Chapter),
        { Topic: not null } => _at with { Topic = null, Page = 0, Picked = null, Part = null },
        { Section: not null } => new(_at.Chapter),
        _ => null,
    };

    internal void Open(JournalAt at)
    {
        _at = at;
        _isLaid = false;
        _book.Keeps(at);
    }

    private void Lay()
    {
        _isLaid = true;
        if (_at.Sought is null) _field = null;
        foreach (Node old in _page.GetChildren()) if (old != _field) old.QueueFree();
        foreach ((int which, Bookmark mark) in _marks.Index()) mark.IsOpen = Order[which] == _at.Chapter;
        if (_at.Sought is not null) Found();
        else if (!_book.IsOpen(_at.Chapter)) Locked();
        else if (Open() is { } finds) Chapter(finds);
        else Put(new MapSheet(_kit, _book.Reading.CountriesOnMap(), Both.Size), Both.Position);
    }

    private void Found()
    {
        BackArrow();
        JournalChapter? shown = FindHead();
        // Without a new page: it is the same search, shown where something was found.
        if (shown != _at.Chapter && shown is not null) _at = _at with { Chapter = shown };
        if (shown is { } chapter) Chapter(_finds[chapter]);
    }

    private void Chapter(ChapterFinds finds)
    {
        Seq<JournalEntry> listed = Listed(finds);
        // Whatever page is opened, something lies on the right one.
        FoundOne? picked = _at.Picked is { } name ? finds.Of(name) : null;
        picked ??= !IsList ? finds.Newest.FirstOrDefault() : listed.Skip(_at.Page * PicturesSheet.OnPage(finds.Contents.Chapter)).Select(finds.Of).FirstOrDefault(one => one is not null);
        JournalAt at = _at with { Picked = picked?.Entry.What };
        if (_at.Sought is null) Head(finds, listed);
        float top = HeadHigh + (_at.Sought is null ? 0 : MarksHigh);
        Vector2 size = new(Left.Size.X, Left.Size.Y - top);
        Put(JournalAt.IsOnePage(_at.Chapter) && !IsList ? new SmallThings(_kit, _book.Words, finds, at, size, Pick)
            : !IsList ? new ContentsSheet(_kit, _book.Words, finds, size, section => Open(new(_at.Chapter, section)))
            : new PicturesSheet(_kit, _book.Words, finds, listed, Index(finds), at, size, entry => Pick(entry, null), topic => Open(_at with { Topic = topic, Page = 0, Picked = null, Part = null }),
                page => Open(_at with { Page = page, Picked = null, Part = null })), Left.Position + new Vector2(0, top));
        if (picked is null) return;
        string? part = _at.Part ?? picked.Part;
        Put(new FoundPage(_kit, _book.Words, picked, part, Right.Size, () => Large(listed, picked.Entry), which => Open(_at with { Picked = picked.Entry.What, Part = which })), Right.Position);
        if (IsLargeAtOnce && _large is null) Large(listed, picked.Entry);
    }

    /// <summary>Pages of pictures, not a chapter's first page.</summary>
    private bool IsList => _at.Section is not null || _at.IsNewest || _at.Sought is not null;

    /// <summary>What lies on the left page, in all its pages.</summary>
    private Seq<JournalEntry> Listed(ChapterFinds finds) => _at switch
    {
        { Sought: not null } => Hits(finds.Contents.Chapter),
        { IsNewest: true } => finds.Newest.Select(one => one.Entry).ToSeq(),
        { Section: { } section } => finds.BySection.GetValueOrDefault(section, []).Where(entry => _at.Topic is null || entry.Topic?.Key == _at.Topic).ToSeq(),
        _ => finds.Contents.Entries,
    };

    private IReadOnlyList<IndexLine> Index(ChapterFinds finds)
    {
        if (_at is not { IsNewest: false, Section: { } section }) return [];
        Seq<JournalEntry> all = finds.BySection.GetValueOrDefault(section, []);
        IndexLine[] lines = [.. all.Where(entry => entry.Topic is not null).GroupBy(entry => entry.Topic!.Key).OrderBy(topic => topic.Key, StringComparer.Ordinal)
            .Select(topic => new IndexLine(topic.Key, _kit.Book.Say(topic.First().Topic!.Name), topic.First().Topic!.Sign, topic.Count(entry => finds.Of(entry) is not null)))];
        return lines.Length < 2 ? [] : [new(null, _kit.Book.Say(Line.Of("journal/all")), null, all.Count(entry => finds.Of(entry) is not null)), .. lines];
    }

    private void Head(ChapterFinds finds, Seq<JournalEntry> listed)
    {
        float from = Left.Position.X;
        if (Above() is not null)
        {
            BackArrow();
            from += 66;
        }
        int found = listed.Count(entry => finds.Of(entry) is not null);
        Line name = _at.IsNewest ? Line.Of("journal/newest") : _at.Section is { } section ? finds.Contents.Sections[section].Name : JournalChapters.NameOf(finds.Contents.Chapter);
        Put(new Words(_kit, name, TextSize.Title, Weight.Heavy) { GivesWay = true, Size = new(Left.End.X - from - Newest - FindWide - Much, 52) }, new(from, Left.Position.Y));
        Words much = new(_kit, _at.IsNewest ? Line.Of("journal/found", ("found", Amount.Of(found))) : Line.Of("journal/found-of", ("found", Amount.Of(found)), ("all", Amount.Of(listed.Count))), TextSize.Strong, Weight.Bold) { Size = new(Much - 12, 52), Ink = Colours.Faint, Align = HorizontalAlignment.Right };
        Put(much, new(Left.End.X - Newest - FindWide - Much, Left.Position.Y));
        Put(new SignButton(_kit, "glass", Line.Of("journal/find"), Find, 50) { Size = new(50, 50) }, new(Left.End.X - Newest - 50, Left.Position.Y + 1));
        if (!_at.IsNewest && finds.Newest.Count > 0) Put(new WordButton(_kit, Line.Of("journal/newest"), () => Open(new(_at.Chapter, IsNewest: true)), size: ButtonSize.Small) { Size = new(176, 46) }, new(Left.End.X - 176, Left.Position.Y + 3));
    }

    private void BackArrow() => Put(new SignButton(_kit, "arrow", Line.Of("kit/back"), () => StepBack(), 52) { Size = new(52, 52) }, Left.Position);

    private void Pick(JournalEntry entry, string? part)
    {
        ChapterFinds finds = _finds[entry.Chapter];
        if (finds.Of(entry) is { IsNew: true } one)
        {
            finds.LookAt(one);
            _marks[Array.IndexOf(Order, entry.Chapter)].New = finds.New;
            _book.LooksAt(entry.Names.Where(name => _book.Profile.Find(name) is not null).Select(ChapterFinds.Looked).ToSeq());
        }
        Open(_at with { Picked = entry.What, Part = part });
    }

    /// <summary>The picked picture over the whole screen; its arrows go through what lies on the left.</summary>
    private void Large(Seq<JournalEntry> listed, JournalEntry picked)
    {
        ChapterFinds finds = Open()!;
        FoundOne[] all = [.. listed.Select(finds.Of).OfType<FoundOne>()];
        int now = Math.Max(0, Array.FindIndex(all, one => one.Entry.What == picked.What));
        string? part = _at.Part;
        AddChild(_large = new(_kit, steps => { now = (now + steps + all.Length) % all.Length; part = null; Show(); }, () => StepBack()));
        _large.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        Show();

        void Show() => _large?.Show(_book.Words.PictureOf(all[now].Entry, part ?? all[now].Part).Key, _book.Words.Of(all[now], part ?? all[now].Part).Name);
    }

    /// <summary>A chapter whose building doesn't stand says what to build.</summary>
    private void Locked()
    {
        const float Side = 300;
        Key<BuildingKind> building = JournalChapters.OpenedBy(_at.Chapter);
        Put(new Icon(_kit, "buildings/" + building, null) { Size = new(Side, Side), IsGrey = true }, new(Left.GetCenter().X - Side / 2, 260));
        Put(new Words(_kit, Line.Of("journal/build-first", ("building", _book.Reading.NameOf(building))), TextSize.Heading, Weight.Heavy) { Size = new(Left.Size.X - 120, 90), Align = HorizontalAlignment.Center, Wraps = true }, new(Left.Position.X + 60, 260 + Side + 24));
    }

    private static string SignOf(JournalChapter? chapter) => chapter switch
    {
        null => "menus-and-layers/map",
        JournalChapter.Enemies => "buildings/colosseum",
        JournalChapter.Places => "buildings/tournament-grounds",
        JournalChapter.Curios => "menus-and-layers/unknowns",
        JournalChapter.Relics => "menus-and-layers/relics",
        JournalChapter.Events => "paper-and-events/story",
        JournalChapter.Goods => "menus-and-layers/goods",
        JournalChapter.Buildings => "menus-and-layers/build",
        JournalChapter.People => "menus-and-layers/roster",
        JournalChapter.Traits => "buildings/armory",
        _ => "menus-and-layers/items",
    };

    private void Put(Control part, Vector2 at)
    {
        part.Position = at;
        _page.AddChild(part);
    }

    private void Place() => _sheet.Position = ((Size - _sheet.Size) / 2).Round();
}
