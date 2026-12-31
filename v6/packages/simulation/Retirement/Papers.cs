using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Retirement;

/// <summary>Writes what the paper says of who retires and who is back.</summary>
internal static class Papers
{
    /// <summary>What somebody says about it, as a field of an answer.</summary>
    public const string Remarked = "remark";

    /// <summary>In the coming one.</summary>
    public static void ChangeNews(this Change change, Func<RetirementNews, RetirementNews> rewrite) => ChangeNews(change, change.Now.Week() + 1, rewrite);

    public static void PutReturner(this Change change, Id<Unit> unit, Func<Returner, Returner> rewrite)
    {
        if (PaperOf(change.Now, news => news.Returner?.Unit == unit) is { } paper) ChangeNews(change, paper, news => news with { Returner = rewrite(news.Returner!) });
    }

    /// <summary>What the AI has somebody say. Is it another one who speaks now, their written line stays.</summary>
    public static void PutRemark(this Change change, Id<Unit> about, Speaker? speaker, Request answered)
    {
        if (speaker is null || PaperOf(change.Now, news => news.Returner?.Unit == about || news.Leaver?.Unit == about) is not { } paper) return;
        ChangeNews(change, paper, news => news.Returner?.Unit == about
            ? news with { Returner = news.Returner with { Remark = InTheirWords(news.Returner.Remark) } }
            : news with { Leaver = news.Leaver! with { Remark = InTheirWords(news.Leaver.Remark) } });

        Remark? InTheirWords(Remark? remark) => remark?.By == speaker.Unit ? SpokenWords.With(remark, Remarked, answered) : remark;
    }

    private static void ChangeNews(Change change, int paper, Func<RetirementNews, RetirementNews> rewrite)
    {
        RetirementNews news = rewrite(change.Now.NewsOfRetirement(paper));
        if (news == new RetirementNews()) change.Drop(RetirementState.News, paper);
        else change.Put(RetirementState.News, paper, news);
    }

    /// <summary>An answer comes before the week ends, or while its paper isn't opened yet.</summary>
    private static int? PaperOf(Reading reading, Func<RetirementNews, bool> tells) =>
        new[] { reading.Week() + 1, reading.Week() }.Where(week => tells(reading.NewsOfRetirement(week))).Cast<int?>().FirstOrDefault();
}
