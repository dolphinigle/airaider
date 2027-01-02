using Misfits.Core;
using Misfits.Prestige;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>Before the painting of a new tier a few people say something of it (D-1103 point 2764).</summary>
internal static class AtNewTier
{
    /// <returns>Empty: the week reached none, or the one every company begins with.</returns>
    public static Seq<Remark> Say(Reading reading, Dice dice, Seq<Fact> facts)
    {
        if (facts.OfType<TierReached>().Select(reached => reading.Def(reached.Tier)).MaxBy(tier => tier.Order) is not { Order: > 1 } tier) return [];
        Key<Moment> moment = new($"prestige/tier-{tier.Order}");
        return dice.Shuffle(reading.Mercs().Concat(reading.Thralls())).Take(reading.The<RecordNumbers>().CommentsAtTier).Select(unit => reading.Say(dice, unit, moment)).ToSeq();
    }
}
