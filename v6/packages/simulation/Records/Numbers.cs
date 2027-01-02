using Misfits.Core;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Records;

/// <param name="GreatFrom">What is as rare as this, or rarer, stands among the greatest memories.</param>
/// <param name="MostGreat">So many of them at most.</param>
/// <param name="MostFollowed">So many goals stand in the corner of the fort.</param>
/// <param name="CommentsInReport">People say so much of a week at most.</param>
/// <param name="CommentsInNews">And so much under the small news of a newspaper.</param>
/// <param name="CommentsAtTier">And so many before the painting of a new tier.</param>
public sealed record RecordNumbers(Key<RecordNumbers> Key, MemoryRarity GreatFrom, int MostGreat, int MostFollowed, int CommentsInReport, int CommentsInNews, int CommentsAtTier) : IRow<RecordNumbers>
{
    /// <summary>In the place of the week's story, when there is none.</summary>
    public required Engraved WithoutStory { get; init; }
    /// <summary>Beside one that doesn't fill the front. Of more stars than any here, it does.</summary>
    public Seq<EngravedBeside> BesideStory { get; init; } = [];
    public Seq<Engraved> AtTheSide { get; init; } = [];
    /// <summary>How loud it is when somebody retires, or comes back.</summary>
    public required Star RetirementStar { get; init; }
    /// <summary>So many people stand in one box of the chronicle.</summary>
    public required int MostInABox { get; init; }
    /// <summary>The report warns of a good that is gone so soon.</summary>
    public required int GoneWithinWeeks { get; init; }
    /// <summary>In letters, when the AI writes it.</summary>
    public required int LongestComment { get; init; }
    public required int LongestTitle { get; init; }
    /// <summary>Of an event.</summary>
    public required int LongestStory { get; init; }
    /// <summary>What somebody says on the year that is over, in the first paper after it.</summary>
    public required Key<Moment> GoodYear { get; init; }
    /// <summary>At its end we were less famous than at its beginning.</summary>
    public required Key<Moment> HardYear { get; init; }
}
