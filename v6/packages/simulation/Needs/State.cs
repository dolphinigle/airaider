using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>Morale of a merc, Terror of a thrall. It is set once a week, and the week after lives on it.</summary>
/// <param name="Why">What made it, beside what their needs gave.</param>
internal sealed record Spirits(Amount Points, Seq<Entry> Why);

/// <summary>How a need was met in the last week.</summary>
/// <param name="IsMet">They got something of it, however little.</param>
/// <param name="IsShort">Too little of what is eaten or drunk.</param>
public sealed record NeedMet(Key<Need> Need, bool IsMet, bool IsShort, Seq<Entry> Points);

internal sealed record Got(Seq<NeedMet> Needs);

/// <param name="Weeks">In a row, for each need of which they went short.</param>
internal sealed record Hunger(ImmutableSortedDictionary<Key<Need>, int> Weeks);

/// <param name="Goods">They are not given these.</param>
internal sealed record Refused(Seq<Key<Good>> Goods);

public enum ServedTo { Everyone, Nobody, Custom }

/// <param name="NewcomersToo">Whoever joins gets it.</param>
public sealed record ServingRule(ServedTo To, bool NewcomersToo)
{
    public static readonly ServingRule ForAll = new(ServedTo.Everyone, NewcomersToo: true);
}

/// <param name="From">The first week in which they are given them.</param>
internal sealed record OwnThings(Seq<Key<Comfort>> Comforts, int From);

/// <param name="Week">The first it counts in.</param>
/// <param name="Weeks">It fades over these. None: it stays until it is ended.</param>
public sealed record Mood(Key<MoodKind> Kind, Amount Points, int Week, int Weeks);

internal sealed record Moods(Seq<Mood> All);

/// <param name="Until">The last week in which it is met for nothing.</param>
internal sealed record MetFree(int Until);

internal sealed record FirstTime(int Week);

internal static class NeedState
{
    public static readonly TablePen<Id<Unit>, Spirits> Spirits = new("spirits", 1);
    public static readonly TablePen<Id<Unit>, Got> Got = new("needs-met", 1);
    public static readonly TablePen<Id<Unit>, Hunger> Hunger = new("hunger", 1);
    public static readonly TablePen<Id<Unit>, Refused> Refused = new("goods-refused", 1);
    public static readonly TablePen<GoodFor, ServingRule> Rules = new("serving-rules", 1);
    public static readonly TablePen<Id<Unit>, OwnThings> OwnThings = new("own-comforts", 1);
    public static readonly TablePen<Id<Unit>, Moods> Moods = new("moods", 1);
    public static readonly TablePen<Key<Need>, MetFree> Free = new("needs-met-free", 1);
    public static readonly TablePen<GoodFor, FirstTime> FirstServed = new("first-served", 1);
}
