using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>The newspaper of a week, this one's or an old one. What its stories say lies on the disk: who shows it looks it up by their numbers.</summary>
/// <param name="Season">Behind its title.</param>
/// <param name="Weeks">Of its year, from the first spring week on.</param>
/// <param name="News">The small ones, those with the most stars on top.</param>
/// <param name="Front">The week's events: none, one, or two that could not wait.</param>
/// <param name="Middle">Beside the front's story or in its place.</param>
/// <param name="Side">For what room there is at the right, in this order.</param>
/// <param name="ThisWeek">What earlier and new events still do.</param>
/// <param name="ComingUp">Of an old one nothing: it is no longer to come.</param>
public sealed record NewspaperView(int Week, Key<Season> Season, Seq<WeekTileView> Weeks, Seq<SmallNewsView> News, Seq<FrontStory> Front, Seq<EngravedView> Middle, Seq<EngravedView> Side,
    Seq<GoingOnView> ThisWeek, Seq<ComingView> ComingUp)
{
    /// <summary>It is a year's first: the year before stands in its middle, or is a band under what could not wait.</summary>
    public EditionView? Edition { get; init; }

    /// <summary>Who retired, and who is back: with them the week has no event, but for what could not wait.</summary>
    public Seq<RetirementStory> Retirement { get; init; } = [];

    /// <summary>All who say something in it. Of a band over the year before nobody does.</summary>
    public IEnumerable<RemarkView> Speakers() => Front.Select(story => story.Says).Concat(Retirement.SelectMany(story => new[] { story.OwnWords, story.Says })).Concat(News.Select(small => small.Says)).Append(Front.Count == 0 ? Edition?.Says : null).OfType<RemarkView>();
}

/// <param name="OfSeason">From 1.</param>
/// <param name="Brings">What is known of it. None: nothing, or it is over.</param>
public sealed record WeekTileView(Key<Season> Season, int OfSeason, bool IsThis, ComingView? Brings);

/// <param name="Picture">Its name among the pictures: "paper/news/the-well".</param>
/// <param name="Says">The line under it. None: a picture alone.</param>
public sealed record EngravedView(string Picture, EngravingKind Kind, Line? Says);

/// <param name="Picture">Its name among the pictures: "events/n0004-1".</param>
public sealed record SmallNewsView(SmallNews News, Star Star, string Picture, Seq<CastView> Cast)
{
    public RemarkView? Says { get; init; }
}

/// <param name="IsBreaking">It could not wait, and is stamped.</param>
public sealed record FrontStory(NewsStory Story, Star Star, bool IsBreaking, string Picture, Seq<CastView> Cast, Seq<DeedView> Did)
{
    /// <summary>The one it put on the board, if that is still there.</summary>
    public Id<Quest>? Quest { get; init; }
    public RemarkView? Says { get; init; }
}

/// <summary>Somebody as they stand on a story's picture.</summary>
public sealed record CastView(Id<Unit> Unit, string Name, Key<Look> Look, Pose Pose);

/// <summary>Somebody who says something about it, as they look now.</summary>
public sealed record RemarkView(Remark Remark, string Name, Key<Look> Look, Star Star, Key<Voice>? Voice);

/// <param name="IsGood">None: neither.</param>
public sealed record DeedView(Outcome? What, Line Says, int? Weeks, bool? IsGood);

/// <param name="Story">The event it came with.</param>
/// <param name="Weeks">So long it goes on, with this one.</param>
public sealed record GoingOnView(Id<NewsStory> Story, DeedView Deed, int Weeks);

public sealed record ComingView(Foreseen What, Line Says)
{
    public int In => What.In;
    public bool IsThreat => What is ThreatEnds;
}

public static class Newspapers
{
    private const int WeeksAhead = 5, MostInACrowd = 3;

    private static readonly Derived<int, NewspaperView> View = new("a week's newspaper", Of);

    /// <summary>What becomes of a quest that an event brought, or of somebody in a story, shows in an old paper too: it is read from the game as it is now.</summary>
    public static NewspaperView NewspaperView(this Reading reading, int week) => reading.Get(View, week);

    private static NewspaperView Of(Reading reading, int week)
    {
        bool isNow = week == reading.Week();
        Paper? paper = reading.PaperOf(week);
        Seq<ComingView> coming = isNow ? reading.ComingViews() : [];
        return new(week, reading.SeasonOf(week).Key, Tiles(reading, week, coming), (paper?.News ?? []).Select(reading.SmallNewsView).ToSeq(),
            reading.StoriesOf(week).Select(story => reading.FrontStory(story, paper, isNow)).ToSeq(), Engraved(reading, paper?.Middle), Engraved(reading, paper?.Side),
            reading.StillOn(week).Select(on => new GoingOnView(on.Story.Id, Did(reading, on.Story, on.Deed), on.Weeks)).ToSeq(), coming.Where(one => one.In <= WeeksAhead).ToSeq())
        {
            Edition = reading.EditionOf(week),
            Retirement = reading.RetirementIn(week),
        };
    }

    /// <summary>All of its year: also the first spring's first week, in which nobody has played yet.</summary>
    private static Seq<WeekTileView> Tiles(Reading reading, int week, Seq<ComingView> coming) =>
        reading.WeeksOfYear(reading.Year(week)).Select(one => new WeekTileView(one.Season, one.OfSeason, one.Week == week, coming.BroughtBy(one.Week - week))).ToSeq();

    /// <param name="OfYear">From 1.</param>
    internal readonly record struct WeekOfAYear(int Week, int OfYear, Key<Season> Season, int OfSeason);

    /// <summary>All sixteen: also the week before the first one of the game.</summary>
    internal static IEnumerable<WeekOfAYear> WeeksOfYear(this Reading reading, int year)
    {
        int now = reading.Week(), first = now - reading.WeekOfYear(now) + 1 - (reading.Year(now) - year) * reading.WeeksInYear();
        return Enumerable.Range(0, reading.WeeksInYear()).Select(number =>
        {
            // That one is of the same season as the week after it.
            int week = first + number, seen = Math.Max(week, 1);
            return new WeekOfAYear(week, number + 1, reading.SeasonOf(seen).Key, reading.WeekOfSeason(seen) - (seen - week));
        });
    }

    /// <summary>All that is known of the year to come.</summary>
    internal static Seq<ComingView> ComingViews(this Reading reading) => reading.ComingUp(reading.WeeksInYear()).Select(one => Coming(reading, one)).ToSeq();

    /// <summary>The first of it in the week that is so far off. That a season begins, its own colours say.</summary>
    internal static ComingView? BroughtBy(this Seq<ComingView> coming, int weeksOff) => coming.FirstOrDefault(what => what.In == weeksOff && what.What is not SeasonBegins);

    internal static SmallNewsView SmallNewsView(this Reading reading, SmallNews news)
    {
        News row = reading.Def(news.News);
        return new(news, row.Star, Picture(row.Key.Name, news.Story), Cast(reading, row.Stories[news.Story - 1].Poses, news.A, news.B)) { Says = Says(reading, news.Comment) };
    }

    /// <param name="isNow">It is this week's.</param>
    internal static FrontStory FrontStory(this Reading reading, NewsStory told, Paper? paper, bool isNow)
    {
        Event row = reading.Def(told.Event);
        Story story = row.Stories[told.Story - 1];
        Seq<CastView> cast = Cast(reading, story.Poses, told.A, told.B);
        return new(told, row.Star, row.Comes == Comes.Must, Picture(row.Key.Name, told.Story), cast.Count == 0 && isNow ? Crowd(reading, told.Id, story) : cast, told.Did.Select(deed => Did(reading, told, deed)).ToSeq())
        {
            Quest = told.CardOf() is { } card && reading.Quest(card) is not null ? card : null,
            Says = Says(reading, paper?.OnTheFront.FirstOrDefault(comment => comment.Of == told.Id)?.Says),
        };
    }

    private static Seq<EngravedView> Engraved(Reading reading, Seq<Key<Engraving>>? all) => (all ?? []).Select(reading.Def)
        .Select(row => new EngravedView(Picture(row.Key), row.Kind, row.Kind == EngravingKind.Large ? null : reading.WordOf(row.Key, "line"))).ToSeq();

    internal static string Picture(string row, int story) => $"events/{row}-{story}";

    internal static string Picture(Key<Engraving> engraving) => $"paper/news/{engraving}";

    private static Seq<CastView> Cast(Reading reading, Poses poses, Id<Unit>? a, Id<Unit>? b)
    {
        return [.. One(a, poses.A), .. One(b, poses.B)];

        CastView[] One(Id<Unit>? who, Pose? pose) => who is { } unit ? [InCast(reading, unit, pose ?? Pose.Idle)] : [];
    }

    /// <summary>Where nobody is named but our people are in it, some of them stand there. Who, is kept nowhere, so an old paper has nobody.</summary>
    private static Seq<CastView> Crowd(Reading reading, Id<NewsStory> id, Story story) => story is not { Crowd: { } crowd, Poses.All: { } pose } ? []
        : reading.Settled("who stands in a story", id.Number).Shuffle(reading.Mercs().Where(merc => crowd == Events.Crowd.Both || reading.Unit(merc).Gender == (crowd == Events.Crowd.Men ? Gender.Man : Gender.Woman)).ToSeq())
            .Take(MostInACrowd).Select(merc => InCast(reading, merc, pose)).ToSeq();

    internal static CastView InCast(this Reading reading, Id<Unit> unit, Pose pose)
    {
        Unit who = reading.Unit(unit);
        return new(unit, who.Name.Given, who.Look, pose);
    }

    private static RemarkView? Says(Reading reading, Remark? remark) => remark is null ? null : reading.RemarkView(remark);

    internal static RemarkView RemarkView(this Reading reading, Remark remark)
    {
        Unit who = reading.Unit(remark.By);
        return new(remark, who.Name.Given, who.Look, reading.StarOf(remark.By), who.Voice);
    }

    private static DeedView Did(Reading reading, NewsStory story, Deed deed) => new(deed.What, deed.Says, deed.Weeks, deed.What switch
    {
        MovesGold { Way: var way } => way == Way.Up,
        MovesGood { Way: var way } => way == Way.Up,
        MovesWork { Way: var way } => way == Way.Up,
        MovesOutput { Way: var way } => way == Way.Up,
        MovesMorale { Way: var way } => way == Way.Up,
        MovesTerror { Way: var way } => way == Way.Up,
        MovesFavour { Way: var way } => way == Way.Up,
        MovesQuestPay { Way: var way } => way == Way.Up,
        MovesNeed { Pace: var pace } => pace != Pace.Faster,
        MovesTraining { Sooner: var sooner } => sooner,
        MovesRecoveryOf { Sooner: var sooner } => sooner,
        HealsSomebody => true,
        HurtsThem or HardensQuest or RaidersTake or RuinsGoodsOfNeed or RuinsGoodsOfBuilding => false,
        _ => reading.Def(story.Event).Side is { } side ? side == Side.Good : null,
    });

    private static ComingView Coming(Reading reading, Foreseen what) => new(what, what switch
    {
        SeasonBegins begins => Line.Of("paper/coming/season", ("season", reading.NameOf(begins.Season))),
        ThreatEnds { Threat: Raiders raiders } => Line.Of("paper/coming/raid", ("who", reading.NameOf(raiders.By))),
        ThreatEnds { Threat: Collectors collectors } => Line.Of("paper/coming/collectors", ("who", reading.NameOf(collectors.Of))),
        ThreatEnds { Threat: Runaway runaway } => Line.Of("paper/coming/runaway", ("who", new Somebody(runaway.Unit))),
        LessonEnds ends => Line.Of("paper/coming/lesson", ("who", new Somebody(ends.Pupil)), ("skill", reading.NameOf(ends.Skill))),
        SideQuestsLapse { Many: 1 } => Line.Of("paper/coming/side-quest"),
        SideQuestsLapse lapse => Line.Of("paper/coming/side-quests", ("many", Amount.Of(lapse.Many))),
        ChildComes { From: ChildStage.Expected } => Line.Of("paper/coming/birth"),
        ChildComes => Line.Of("paper/coming/child-home"),
        ComesBack back => Line.Of("paper/coming/comes-back", ("who", new Somebody(back.Unit))),
        _ => throw new ArgumentOutOfRangeException(nameof(what)),
    });
}
