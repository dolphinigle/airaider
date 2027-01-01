using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>What somebody is to one who is close to them: a partner, a relative or a best friend.</summary>
/// <param name="Tie">Only of a relative.</param>
public sealed record Closeness(Bond? Bond, Key<Tie>? Tie);

public static class CloseOnes
{
    /// <summary>All that somebody close can be: friends and rivals aren't.</summary>
    public static Seq<Closeness> EveryCloseness(this Reading reading) =>
        [.. new[] { Bond.Married, Bond.Engaged, Bond.Lovers, Bond.BestFriends }.Select(bond => new Closeness(bond, Tie: null)), .. reading.Defs<Tie>().Select(tie => new Closeness(Bond: null, tie.Key))];

    /// <summary>Somebody goes or comes back: what they are to each who is close is told, before anything of it changes.</summary>
    internal static void Tell(Change change, Id<Unit> unit)
    {
        foreach (Id<Unit> other in change.Now.Company())
            if (other != unit && change.Now.ClosenessOf(unit, other) is { } close) change.Tell(new CloseTo(unit, other, close));
    }

    /// <summary>None: they aren't close.</summary>
    public static Closeness? ClosenessOf(this Reading reading, Id<Unit> unit, Id<Unit> to)
    {
        Pair pair = reading.PairAt(unit, to);
        Bond? couple = pair.Romance?.Stage switch
        {
            RomanceStage.Married => Bond.Married,
            RomanceStage.Engaged => Bond.Engaged,
            RomanceStage.Lovers => Bond.Lovers,
            _ => null,
        };
        return couple is not null ? new(couple, Tie: null)
            : reading.KinTie(unit, to) is { } tie ? new(Bond: null, tie)
            : pair.Status == Status.BestFriends ? new(Bond.BestFriends, Tie: null) : null;
    }
}
