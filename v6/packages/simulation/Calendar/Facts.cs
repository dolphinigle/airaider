using Misfits.Core;

namespace Misfits.Calendar;

/// <summary>Whoever hears it reads the new week already.</summary>
public sealed record WeekTurned(int Week) : Fact;

public sealed record SeasonTurned(Key<Season> Season, int Year) : Fact;
