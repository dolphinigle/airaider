using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Retirement;

namespace Misfits.Records;

/// <summary>The company's chronicle of one year, the running one or one that is over: nothing of it is kept, it is read from what the weeks left behind.</summary>
/// <param name="Awards">None while the year runs.</param>
/// <param name="Said">None without the AI.</param>
/// <param name="Weeks">Those that were played.</param>
public sealed record YearPage(int Year, YearNumbers Numbers, Seq<AwardGiven> Awards, Seq<YearRemark> Said, Seq<WeekOfYear> Weeks);

/// <param name="Joined">Whoever became one of us: hired, won over, made a thrall, come back, or born here and grown up.</param>
/// <param name="Prestige">At its end, like the buildings.</param>
public sealed record YearNumbers(int QuestsWon, Amount Gold, Amount Prestige, int Joined, int RaidsBeaten, int Buildings);

/// <param name="Stories">Those with the most stars first, and the week's event before others.</param>
public sealed record WeekOfYear(int Week, Seq<YearStory> Stories, Seq<NewsBox> Boxes);

/// <summary>The stars alone say how loud it is.</summary>
public abstract record YearStory(Star Star);

public sealed record EventOfWeek(Star Star, NewsStory Story) : YearStory(Star);

/// <summary>Somebody retired, or came back.</summary>
public sealed record RetirementOfWeek(Star Star, RetirementNews News) : YearStory(Star);

public sealed record QuestOfWeek(Star Star, QuestInBrief Quest) : YearStory(Star);

public sealed record SmallNewsOfWeek(Star Star, SmallNews News) : YearStory(Star);

public static class Years
{
    private static readonly Happening[] BecameOneOfUs = [Happening.Joined, Happening.WonOver, Happening.MadeThrall, Happening.CameBack, Happening.ChildHome];

    public static YearPage YearPage(this Reading reading, int year)
    {
        int[] weeks = [.. reading.WeeksOf(year).Where(week => reading.InBrief(week) is not null)];
        return new(year, NumbersOf(reading, weeks), reading.AwardsOf(year), reading.SaidOnTheYear(year), weeks.Select(week => new WeekOfYear(week, StoriesOf(reading, week), NewsBoxes.Of(reading, week))).ToSeq());
    }

    private static YearNumbers NumbersOf(Reading reading, int[] weeks)
    {
        WeekInBrief[] all = [.. weeks.Select(week => reading.InBrief(week)!)];
        QuestInBrief[] won = [.. all.Select(week => week.Quest).OfType<QuestInBrief>().Where(quest => quest.IsWon)];
        return new(
            won.Length,
            all.Aggregate(Amount.Zero, (sum, week) => sum + week.GoldIn),
            all.LastOrDefault()?.Prestige ?? Amount.Zero,
            weeks.SelectMany(week => reading.HappenedIn(week)).Count(memory => BecameOneOfUs.Contains(reading.Def(memory.Kind).What)),
            won.Count(quest => quest.IsRaid),
            all.LastOrDefault()?.Buildings ?? 0);
    }

    private static Seq<YearStory> StoriesOf(Reading reading, int week)
    {
        RecordNumbers numbers = reading.The<RecordNumbers>();
        RetirementNews retirement = reading.NewsOfRetirement(week);
        YearStory[] all =
        [
            .. reading.StoriesOf(week).Select(story => new EventOfWeek(reading.Def(story.Event).Star, story)),
            .. retirement == new RetirementNews() ? Array.Empty<YearStory>() : [new RetirementOfWeek(numbers.RetirementStar, retirement)],
            .. reading.InBrief(week)?.Quest is { } quest ? [new QuestOfWeek(reading.StarOf(quest), quest)] : Array.Empty<YearStory>(),
            .. (reading.PaperOf(week)?.News ?? []).Select(news => new SmallNewsOfWeek(reading.Def(news.News).Star, news)),
        ];
        return all.OrderByDescending(story => story.Star).ToSeq();
    }

    /// <summary>A quest is told as loudly as it was hard.</summary>
    public static Star StarOf(this Reading reading, QuestInBrief quest) => Star.Of(reading.Def(quest.Difficulty).Order);
}
