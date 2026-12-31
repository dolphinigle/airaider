using Misfits.Core;
using Misfits.Fight;

namespace Misfits.Finds;

/// <summary>How many stars somebody has who is found.</summary>
public static class Stars
{
    /// <summary>The best of as many throws as somebody of level 1 would need weeks for this work. Less than one week's is one throw.</summary>
    public static Star StarOf(this Reading reading, Dice dice, Amount work) => dice.Pick(reading.StarsFor(work), one => (int)one.Chance.Parts).Star;

    /// <summary>From a quest of this difficulty and level.</summary>
    internal static Star StarFrom(this Reading reading, Dice dice, Key<Difficulty> difficulty, int level)
    {
        FindNumbers numbers = reading.The<FindNumbers>();
        LootOdds odds = reading.OddsOf(difficulty);
        Star thrown = reading.StarOf(dice, reading.OrdinaryWorkAt(level) * odds.Throws);
        Star star = new(thrown.Halves + odds.MoreHalfStars);
        return star < numbers.LeastStar ? numbers.LeastStar : star > odds.Most ? odds.Most : star;
    }

    internal static LootOdds OddsOf(this Reading reading, Key<Difficulty> difficulty) => reading.Def(new Key<LootOdds>(difficulty.Name));

    /// <summary>What somebody of this level usually gets done in a week, in a building as good as it should be by then.</summary>
    public static Amount OrdinaryWorkAt(this Reading reading, int level) => At(reading.The<FindNumbers>().OrdinaryWork, level);

    /// <summary>Of a list with one for each level. Past its end it stays as it is.</summary>
    internal static T At<T>(Seq<T> byLevel, int level) => byLevel[Math.Clamp(level, 1, byLevel.Count) - 1];

    /// <summary>How surely each star comes. The throws need not be whole.</summary>
    internal static Seq<(Star Star, Share Chance)> StarsFor(this Reading reading, Amount work)
    {
        Share throws = (Unrounded.Of(work) / Unrounded.Of(reading.OrdinaryWorkAt(1))).ToShare();
        if (throws < Share.All) throws = Share.All;
        List<(Star, Share)> chances = [];
        (long upTo, Share before) = (0, Share.None);
        long all = reading.The<FindNumbers>().OneThrow.Values.Sum();
        foreach ((Star star, int often) in reading.The<FindNumbers>().OneThrow)
        {
            upTo += often;
            Share none = Power.Of(new(Rounding.Divide((Int128)upTo * Share.Whole, all)), throws);
            chances.Add((star, none - before));
            before = none;
        }
        return chances.ToSeq();
    }
}
