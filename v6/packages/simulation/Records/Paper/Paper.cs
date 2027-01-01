using Misfits.Core;
using Misfits.Events;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>
/// The newspaper of a week as it was printed, so that an old one looks as it did. What stands on its front, Events (<see cref="Newspaper.StoriesOf"/>)
/// and Retirement (its news) know for good.
/// </summary>
/// <param name="News">The small news, those with the most stars on top.</param>
/// <param name="Middle">Beside the week's story, or in its place.</param>
/// <param name="Side">For what room there is at the right, in this order.</param>
public sealed record Paper(Seq<SmallNews> News, Seq<FrontComment> OnTheFront, Seq<Key<Engraving>> Middle, Seq<Key<Engraving>> Side);

/// <param name="Story">Its number in the row, the first is 1.</param>
public sealed record SmallNews(Key<News> News, int Story)
{
    public Id<Unit>? A { get; init; }
    public Id<Unit>? B { get; init; }
    /// <summary>What else its text names.</summary>
    public Seq<Slot> With { get; init; } = [];
    public Remark? Comment { get; init; }
}

public sealed record FrontComment(Id<NewsStory> Of, Remark Says);

public sealed record PaperPrinted(int Week) : Fact;

public static class Papers
{
    /// <summary>None: that week had none.</summary>
    public static Paper? PaperOf(this Reading reading, int week) => reading.Row(RecordState.Papers.Table, week);
}
