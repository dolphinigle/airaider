using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Stock;

/// <summary>How much there is of something. What there is none of has no row.</summary>
internal sealed record Held(Amount Amount);

public enum SetAsideKind
{
    /// <summary>Still held, but not free: the Prestige a tier needs.</summary>
    InUse,
    /// <summary>Gone from what is held, waiting for the end of the week: goods for a delivery.</summary>
    Promised,
}

public sealed record SetAside(Id<SetAside> Id, SetAsideKind Kind, Seq<Price> What, Line For);

/// <summary>Why there is more or less of something.</summary>
public sealed record Entry(Amount Amount, Line Why);

/// <summary>What happened to one good, or to the gold, in one week.</summary>
/// <param name="Made">By the fort's own work. A gift is no making.</param>
/// <param name="Used">By work and needs. A sale is no use.</param>
/// <param name="Wanted">What work and needs would have used, had there been enough. Never less than what they used.</param>
public sealed record BookPage(Amount Made, Amount Used, Amount Wanted, Seq<Entry> Entries)
{
    public static readonly BookPage Blank = new(Amount.Zero, Amount.Zero, Amount.Zero, []);
}

internal static class StockState
{
    public static readonly TablePen<Holding, Held> Held = new("held", 1);
    public static readonly TablePen<Id<SetAside>, SetAside> SetAside = new("set-aside", 1);
    public static readonly TablePen<Holding, BookPage> ThisWeek = new("book-this-week", 1), LastWeek = new("book-last-week", 1);

    public static readonly ImmutableSortedDictionary<Holding, BookPage> NoPages = ImmutableSortedDictionary<Holding, BookPage>.Empty;
}
