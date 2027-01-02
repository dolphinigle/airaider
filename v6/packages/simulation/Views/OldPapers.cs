using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Records;

namespace Misfits.Views;

/// <summary>A year by its weeks, as the old papers and the calendar show it.</summary>
/// <param name="Review">What its own page tells, which then hangs beside the papers. None: it still runs.</param>
public sealed record YearOfPapersView(int Year, EditionView? Review, Seq<PaperOfWeekView> Weeks)
{
    public bool IsOver => Review is not null;
}

/// <param name="OfYear">From 1.</param>
/// <param name="Week">Whose paper it is. None: it is still to come, or it was before the company's first.</param>
/// <param name="Star">The most that an event of it has. None: none was told of.</param>
/// <param name="Picture">The main one of its front, by its name. None: no paper, or one without a picture.</param>
/// <param name="Brings">What is known of a week to come.</param>
public sealed record PaperOfWeekView(int OfYear, Key<Season> Season, int? Week, Star? Star, string? Picture, ComingView? Brings);

public static class OldPapers
{
    private static readonly Derived<int, YearOfPapersView> View = new("a year of papers", Of);

    /// <summary>From the first year to the one that runs.</summary>
    public static YearOfPapersView YearOfPapersView(this Reading reading, int year) => reading.Get(View, year);

    /// <summary>The cellar is worth a visit once a year lies in it.</summary>
    public static bool HasOldPapers(this Reading reading) => reading.YearNow() > 1;

    public static int YearNow(this Reading reading) => reading.Year(reading.Week());

    private static YearOfPapersView Of(Reading reading, int year)
    {
        int now = reading.Week(), running = reading.Year(now);
        Seq<ComingView> coming = year == running ? reading.ComingViews() : [];
        return new(year, year < running ? reading.EditionOfYear(year) : null, reading.WeeksOfYear(year).Select(one =>
        {
            bool hasPaper = one.Week >= 1 && one.Week <= now;
            Event? loudest = hasPaper ? reading.StoriesOf(one.Week).Select(story => reading.Def(story.Event)).MaxBy(row => row.Star) : null;
            return new PaperOfWeekView(one.OfYear, one.Season, hasPaper ? one.Week : null, loudest?.Star, hasPaper ? MainPicture(reading, one.Week) : null, coming.BroughtBy(one.Week - now));
        }).ToSeq());
    }

    /// <summary>Of its first event, of the year before when it is a year's first paper, or of what was printed for want of an event.</summary>
    private static string? MainPicture(Reading reading, int week)
    {
        if (reading.StoriesOf(week).FirstOrDefault() is { } first) return Newspapers.Picture(first.Event.Name, first.Story);
        if (reading.RetirementIn(week) is [var retired, ..]) return retired.Life.Picture;
        if (reading.EditionOf(week) is { } edition) return edition.Seasons.Prepend(edition.Greatest).OfType<BestOfSeason>().Select(best => PictureOf(best.Story)).FirstOrDefault(picture => picture is not null);
        return reading.PaperOf(week)?.Middle is [var engraving, ..] ? Newspapers.Picture(engraving) : null;
    }

    /// <summary>None: that of a quest is put together anew each time.</summary>
    private static string? PictureOf(ToldStory story) => story switch
    {
        ToldStory.OfEvent of => of.Story.Picture,
        ToldStory.OfNews of => of.News.Picture,
        ToldStory.OfRetirement of => of.Story.Life.Picture,
        _ => null,
    };
}
