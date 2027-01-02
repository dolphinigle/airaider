using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.Records;

namespace Misfits.Views;

/// <summary>The company's chronicle of one year: the running one so far, or one that is over.</summary>
/// <param name="Weeks">Those that were played.</param>
public sealed record YearView(int Year, bool IsOver, YearNumbers Numbers, Seq<AwardView> Awards, Seq<WeekOfYearView> Weeks)
{
    /// <summary>Somebody on the year as a whole.</summary>
    public RemarkView? Says { get; init; }
}

/// <summary>The middle of a year's first paper: the year before.</summary>
/// <param name="Greatest">What had the most stars, and of as many the first. None: nothing has happened.</param>
/// <param name="People">The first that were given.</param>
/// <param name="Seasons">The greatest of each season, but for that one.</param>
/// <param name="Says">Somebody on the year as a whole.</param>
public sealed record EditionView(int Year, BestOfSeason? Greatest, Seq<AwardView> People, Seq<BestOfSeason> Seasons, RemarkView? Says);

public sealed record BestOfSeason(Key<Season> Season, ToldStory Story);

/// <param name="Amount">So much they had of what it is given for.</param>
/// <param name="Counts">"damage dealt"</param>
public sealed record AwardView(Key<Award> Award, Line Name, CastView Who, Amount Amount, Line Counts, RemarkView? Says);

/// <param name="OfYear">From 1.</param>
/// <param name="Stories">Those with the most stars first.</param>
public sealed record WeekOfYearView(int Week, int OfYear, Key<Season> Season, Seq<ToldStory> Stories, Seq<NewsBoxView> Boxes);

/// <summary>What is told of a week in the chronicle. Its stars alone say how loud.</summary>
public abstract record ToldStory(Star Star)
{
    public sealed record OfEvent(FrontStory Story) : ToldStory(Story.Star);

    public sealed record OfNews(SmallNewsView News) : ToldStory(News.Star);

    /// <summary>Somebody retired, or is back.</summary>
    public sealed record OfRetirement(RetirementStory Story) : ToldStory(Story.Star);

    /// <param name="Name">What it was called where it happened.</param>
    /// <param name="Against">Whom they met there.</param>
    /// <param name="Where">The last fight's room.</param>
    /// <param name="Foes">The strongest there, the strongest first.</param>
    public sealed record OfQuest(Star Star, Line Name, Line Against, RoomOnNotice Where, Seq<Key<Enemy>> Foes, Seq<(CastView Who, bool IsHurt)> Squad, bool IsWon, Amount Gold, Seq<LootView> Loot) : ToldStory(Star);
}

/// <param name="More">So many more there were than there is room for.</param>
public sealed record NewsBoxView(BoxKind Kind, Seq<(CastView? Who, InNewsBox Had)> Who, int More);

public static class YearViews
{
    private const int OnTheFront = 4;

    private static readonly Derived<int, YearView> View = new("a year's page", Of);

    /// <summary>It is read from what the weeks left behind, so it shows everybody as they look now.</summary>
    public static YearView YearView(this Reading reading, int year) => reading.Get(View, year);

    /// <summary>None: there was no year before, or this week isn't the first of one.</summary>
    internal static EditionView? EditionOf(this Reading reading, int week)
    {
        int year = reading.Year(week) - 1;
        return reading.WeekOfYear(week) != 1 || year < 1 ? null : reading.EditionOfYear(year);
    }

    internal static EditionView EditionOfYear(this Reading reading, int year)
    {
        YearView page = reading.YearView(year);
        BestOfSeason? greatest = (from one in page.Weeks from story in one.Stories select new BestOfSeason(one.Season, story)).MaxBy(one => one.Story.Star);
        return new(year, greatest, page.Awards.Take(OnTheFront).ToSeq(),
            (from one in page.Weeks group one by one.Season into season let best = season.SelectMany(one => one.Stories).Where(story => story != greatest?.Story).MaxBy(story => story.Star) where best is not null select new BestOfSeason(season.Key, best)).ToSeq(),
            page.Says);
    }

    private static YearView Of(Reading reading, int year)
    {
        YearPage page = reading.YearPage(year);
        return new(year, year < reading.Year(reading.Week()), page.Numbers,
            page.Awards.Select(award => new AwardView(award.Award, reading.NameOf(award.Award), reading.InCast(award.To, reading.Def(award.Award).Pose), award.Amount, reading.WordOf(award.Award, "counts"), Said(award.Award))).ToSeq(),
            page.Weeks.Select(week => new WeekOfYearView(week.Week, reading.WeekOfYear(week.Week), reading.SeasonOf(week.Week).Key, week.Stories.SelectMany(story => Told(reading, week.Week, story)).ToSeq(), week.Boxes.Select(box => Box(reading, box)).ToSeq())).ToSeq())
        {
            Says = Said(null),
        };

        // With none: on the year as a whole.
        RemarkView? Said(Key<Award>? award) => page.Said.FirstOrDefault(said => said.For == award) is { } said ? reading.RemarkView(said.Remark) : null;
    }

    /// <summary>One each, but for a week in which somebody left and somebody came back.</summary>
    private static Seq<ToldStory> Told(Reading reading, int week, YearStory story) => story switch
    {
        EventOfWeek one => [new ToldStory.OfEvent(reading.FrontStory(one.Story, reading.PaperOf(week), isNow: false))],
        SmallNewsOfWeek one => [new ToldStory.OfNews(reading.SmallNewsView(one.News))],
        QuestOfWeek one => [OfQuest(reading, one.Star, one.Quest)],
        RetirementOfWeek => reading.RetirementIn(week).Select(told => (ToldStory)new ToldStory.OfRetirement(told)).ToSeq(),
        _ => throw new ArgumentOutOfRangeException(nameof(story)),
    };

    internal static ToldStory.OfQuest OfQuest(Reading reading, Star star, QuestInBrief quest)
    {
        Place place = reading.Def(quest.Place);
        return new ToldStory.OfQuest(star, quest.Where, reading.NameOf(place.Enemy), QuestBoards.Room(reading, place, quest.LastFight), quest.Foes,
            quest.Squad.Select(unit => (reading.InCast(unit, quest.Hurt.Contains(unit) ? Pose.Sad : quest.IsWon ? Pose.Celebrate : Pose.Idle), quest.Hurt.Contains(unit))).ToSeq(), quest.IsWon, quest.Gold, quest.Loot.Select(loot => LootView.Of(reading, loot)).ToSeq());
    }

    private static NewsBoxView Box(Reading reading, NewsBox box) => new(box.Kind, box.Who.Select(one => (one.Unit is { } unit ? reading.InCast(unit, PoseFor(box.Kind)) : null, one)).ToSeq(), box.More);

    private static Pose PoseFor(BoxKind kind) => kind switch
    {
        BoxKind.Injured => Pose.Sad,
        BoxKind.Healed or BoxKind.LevelUp or BoxKind.StarUp => Pose.Celebrate,
        _ => Pose.Idle,
    };
}
