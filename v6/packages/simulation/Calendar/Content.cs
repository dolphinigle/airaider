using Misfits.Core;

namespace Misfits.Calendar;

/// <param name="Order">Its place in the year. The year is as long as its seasons together.</param>
[Words("name")]
public sealed record Season(Key<Season> Key, int Order, int Weeks) : IRow<Season>;
