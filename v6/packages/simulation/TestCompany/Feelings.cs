using Misfits.Calendar;
using Misfits.Core;
using Misfits.Relations;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.TestCompany;

/// <summary>What people in a test are to each other.</summary>
public static class Feelings
{
    public static void Are(this TestGame game, Id<Unit> a, Id<Unit> b, Pair pair) => game.Do(change => change.PutPair(a, b, pair));

    /// <summary>A meeting this week that brings their opinion to exactly this.</summary>
    public static void Think(this TestGame game, Id<Unit> a, Id<Unit> b, int opinion) => game.Do(change =>
    {
        Pair pair = change.Now.PairAt(a, b) with { Meetings = [] };
        change.PutPair(a, b, pair);
        change.PutPair(a, b, pair with { Meetings = [new(change.Now.Week(), Amount.Of(opinion) - change.Now.OpinionOf(a, b), MetAt.Event)] });
    });
}
