using Godot;
using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Paper.Year;

/// <summary>
/// The company's chronicle: one year as a newspaper that scrolls down, from its greatest people through every week (points 3463 to 3494). READ MORE of a
/// special edition opens it, and so does the Year in Review on the old papers; the years before and after are one press away.
/// </summary>
internal sealed partial class ChroniclePage : Control, IOpenPage
{
    private const float FootHigh = 74, Edge = 150, CardGap = 44, PairGap = 69, BoxGap = 14, AfterStory = 76, InARow = 4;
    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly PaperTools _tools;
    private readonly LongSheet _sheet = new();
    private readonly YearFoot _foot;
    private readonly Dictionary<Key<Season>, Control> _seasons = [];
    private readonly Dictionary<Control, Key<Season>> _seasonOf = [];
    private int _year;
    private YearView? _view;
    private IReadOnlyDictionary<ToldStory, ToldWords> _words = new Dictionary<ToldStory, ToldWords>();
    private IReadOnlyDictionary<Remark, SpokenLine> _said = new Dictionary<Remark, SpokenLine>();
    private Task<(Dictionary<ToldStory, ToldWords>, Dictionary<Remark, SpokenLine>)>? _coming;

    public ChroniclePage(KitTools kit, OpenThings open, PaperTools tools, Action closes, int year)
    {
        (_kit, _open, _tools, _year) = (kit, open, tools, year);
        _foot = new(kit, _tools.Game()!.Defs<Season>().OrderBy(season => season.Order).Select(season => new Named<Season>(season.Key, _tools.Game()!.NameOf(season.Key))).ToArray(), GoTo, Turn);
        AddChild(_sheet);
        AddChild(_foot);
        AddChild(WayBack.Of(kit, closes));
        _sheet.Scrolled += Mark;
        Resized += Place;
    }

    /// <summary>So far down it is opened, from 0 to 1. Only the page of all pieces asks for it.</summary>
    internal float StartsAt { get; init; }

    public void Show(FortPageView fort, Forecast? coming) => Read();

    public bool StepBack() => false;

    public override void _Ready() => Place();

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    public override void _Process(double delta)
    {
        if (_coming is not { IsCompleted: true } come) return;
        _coming = null;
        // What can't be read is the fault of a broken file, and is seen where every fault is.
        (_words, _said) = come.GetAwaiter().GetResult();
        Print();
    }

    private void Read()
    {
        if (_tools.Game() is not { } game) return;
        YearView view = game.YearView(_year);
        if (view.Equals(_view)) return;
        _view = view;
        Func<Dictionary<ToldStory, ToldWords>> told = ToldWords.Of(game, view.Weeks.SelectMany(week => week.Stories), _tools.Words, _kit.Book);
        Func<Dictionary<Remark, SpokenLine>> said = PaperTexts.SaidBy(game, view.Awards.Select(award => award.Says).OfType<RemarkView>(), _tools.People);
        _coming = Task.Run(() => (told(), said()));
        _foot.Show(ToldWords.TitleOf(_year), canGoBack: _year > 1, canGoOn: _year < game.Year(game.Week()));
    }

    private void Turn(int by)
    {
        _year += by;
        Read();
    }

    private void GoTo(Key<Season> season)
    {
        if (_seasons.TryGetValue(season, out Control? part)) _sheet.GlideTo(part);
    }

    private void Mark() => _foot.Mark(_sheet.PartAt(.45f) is { } part && _seasonOf.TryGetValue(part, out Key<Season> season) ? season : null);

    private void Place()
    {
        (_sheet.Size, _foot.Position, _foot.Size) = (new(Size.X, Size.Y - FootHigh), new(0, Size.Y - FootHigh), new(Size.X, FootHigh));
        Print();
    }

    private void Print()
    {
        if (_view is not { } view || _coming is not null || Size.X <= 0) return;
        _seasons.Clear();
        _seasonOf.Clear();
        _sheet.Show([.. Parts(view)]);
        if (StartsAt > 0) _sheet.ScrollTo(StartsAt * _sheet.Whole);
        _foot.Offer([.. _seasons.Keys]);
        Mark();
    }

    private float Wide => LongSheet.WideIn(Size.X);

    private IEnumerable<Control> Parts(YearView view)
    {
        float wide = Wide - 2 * Edge;
        yield return Within(new YearHead(_kit, view, wide));
        foreach ((int row, AwardView[] awards) in view.Awards.Chunk(PeopleOfTheYear.InARow).Index()) yield return Within(new PeopleOfTheYear(_kit, awards, _said, wide, hasHead: row == 0));
        foreach (WeekOfYearView week in view.Weeks.AsEnumerable())
            foreach (Control part in OfWeek(week, wide))
            {
                _seasonOf[part] = week.Season;
                _seasons.TryAdd(week.Season, part);
                yield return part;
            }
    }

    /// <summary>From the loudest down: the black bands over the whole page, two large ones side by side, the small in brown ink, and at the foot what is no story.</summary>
    private IEnumerable<Control> OfWeek(WeekOfYearView week, float wide)
    {
        yield return Within(new WeekHead(_kit, week.Season, _tools.Game()!.NameOf(week.Season), week.OfYear, isFirst: !_seasons.ContainsKey(week.Season), wide));
        ToldStory[] told = [.. week.Stories.Where(_words.ContainsKey)];
        foreach (ToldStory story in told.Where(story => story.Star.Whole >= 4)) yield return With(Laid(story, story.Star.Whole == 5 ? Loud.Screen : Loud.Full, Wide), AfterStory);
        ToldStory[] large = [.. told.Where(story => story.Star.Whole == 3)];
        foreach (ToldStory[] two in large.Chunk(2))
            yield return two.Length == 2 ? Within(Row(two, Loud.Half, (wide - PairGap) / 2, PairGap, wide)) : Within(With(Laid(two[0], Loud.Wide, wide), AfterStory));
        foreach (ToldStory[] four in told.Where(story => story.Star.Whole < 3).Chunk((int)InARow)) yield return Within(Row(four, Loud.Card, (wide - (InARow - 1) * CardGap) / InARow, CardGap, wide));
        foreach (Control row in Boxes(week, wide)) yield return Within(row);

        Article New(ToldStory story, Loud loud) => new(_kit, story, _words[story], week.Season, loud, Size.Y - FootHigh, () => OpenLarge(told, story, week.Season));

        Article Laid(ToldStory story, Loud loud, float room)
        {
            Article article = New(story, loud);
            article.Lay(room);
            return article;
        }

        // Their headlines are as high as the highest, so that the pictures stand in one line.
        SideBySide Row(ToldStory[] stories, Loud loud, float each, float gap, float room)
        {
            Article[] articles = [.. stories.Select(story => New(story, loud))];
            float head = articles.Max(article => article.HeadHigh(each));
            foreach (Article article in articles) article.Lay(each, head);
            return new(articles, room, gap, AfterStory * .6f);
        }
    }

    private IEnumerable<Control> Boxes(WeekOfYearView week, float wide)
    {
        List<Control> row = [];
        float taken = 0;
        foreach (NewsBoxView box in week.Boxes.AsEnumerable())
        {
            PersonalNews news = new(_kit, box);
            if (row.Count > 0 && taken + news.Size.X > wide)
            {
                yield return new SideBySide(row, wide, BoxGap, AfterStory / 2);
                (row, taken) = ([], 0);
            }
            row.Add(news);
            taken += news.Size.X + BoxGap;
        }
        if (row.Count > 0) yield return new SideBySide(row, wide, BoxGap, AfterStory);
    }

    private void OpenLarge(ToldStory[] ofWeek, ToldStory story, Key<Season> season)
    {
        ToldStory[] small = [.. ofWeek.Where(one => one.Star.Whole < 4)];
        StoryPopup.Open(_kit, _open, [.. small.Select(one => new OpenedStory(Opened(_words[one]), one.Star, () => ToldPicture.Of(_kit, one, season), ToldPicture.HasPeople(one)))], Array.IndexOf(small, story));

        // A quest has no story to read: whom it was against stands there.
        static ToldWords Opened(ToldWords words) => words.Text is null ? new(words.Head, null, words.Under) : words;
    }

    /// <summary>In the middle of the page, with its margins.</summary>
    private Control Within(Control part)
    {
        Control page = new() { Size = new(Wide, part.Size.Y), MouseFilter = MouseFilterEnum.Ignore };
        part.Position = new(Edge, 0);
        page.AddChild(part);
        return page;
    }

    private static Control With(Control part, float below)
    {
        Control room = new() { Size = part.Size + new Vector2(0, below), MouseFilter = MouseFilterEnum.Ignore };
        room.AddChild(part);
        return room;
    }
}
