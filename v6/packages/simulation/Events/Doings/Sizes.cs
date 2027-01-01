using Misfits.Core;
using Misfits.Finds;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>How much an event is, by its stars and by how far the company has come.</summary>
internal static class Sizes
{
    private static readonly Derived<Star, StarSize> ByStar = new("size of an event", (reading, star) => reading.Defs<StarSize>().Single(size => size.Star == star));

    public static StarSize SizeOf(this Reading reading, Star star) => reading.Get(ByStar, star);

    /// <summary>In weeks of work of somebody of level 1.</summary>
    public static Unrounded WorthOf(this Reading reading, Star star)
    {
        Seq<Amount> weeks = reading.The<EventNumbers>().Week;
        return Unrounded.Of(weeks[Math.Clamp(reading.WorldLevel(), 1, weeks.Count) - 1]) * reading.SizeOf(star).Worth;
    }

    /// <summary>The wound that costs the most and still no more than such an event is worth. None: even the smallest costs more.</summary>
    public static Star? WoundOf(this Reading reading, Star star)
    {
        Amount gold = (reading.WorthOf(star) * Unrounded.Of(reading.The<StockNumbers>().GoldForWork)).ToWhole();
        return reading.The<WoundNumbers>().Fees.Where(fee => fee.Value <= gold).OrderBy(fee => fee.Value).Select(fee => (Star?)fee.Key).LastOrDefault();
    }
}
