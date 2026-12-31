using Misfits.Core;

namespace Misfits.Calendar;

/// <param name="Order">Its place in the year. The year is as long as its seasons together.</param>
[Words("name")]
public sealed record Season(Key<Season> Key, int Order, int Weeks) : IRow<Season>;

/// <param name="StartsAt">The week of the year in which a company begins, unless its scenario says another.</param>
/// <param name="WinterIsSeen">So many weeks ahead the player is told of it.</param>
public sealed record CalendarNumbers(Key<CalendarNumbers> Key, int StartsAt, int WinterIsSeen) : IRow<CalendarNumbers>;

public sealed record SeasonIs(Key<Season> Season) : Condition;

public sealed record FirstWeekOfYear : Condition;
