using Misfits.Core;
using Misfits.Retirement;

namespace Misfits.Records;

/// <param name="GreatFrom">What is as rare as this, or rarer, stands among the greatest memories.</param>
/// <param name="MostGreat">So many of them at most.</param>
/// <param name="MostFollowed">So many goals stand in the corner of the fort.</param>
/// <param name="CommentsInReport">People say so much of a week at most.</param>
/// <param name="CommentsInNews">And so much under the small news of a newspaper.</param>
public sealed record RecordNumbers(Key<RecordNumbers> Key, MemoryRarity GreatFrom, int MostGreat, int MostFollowed, int CommentsInReport, int CommentsInNews) : IRow<RecordNumbers>;
