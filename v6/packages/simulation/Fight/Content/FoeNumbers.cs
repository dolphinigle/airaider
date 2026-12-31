using Misfits.Core;

namespace Misfits.Fight;

/// <summary>Any share from one to the other, all as likely.</summary>
public sealed record AnyShare(Share From, Share Until)
{
    public Share Throw(Dice dice) => From + new Share(dice.Below((int)(Until - From).Parts + 1));
}

/// <summary>How foes are dealt and what they are worth.</summary>
/// <param name="HowMany">Of one fight, all as likely.</param>
/// <param name="Worth">What a normal one, an elite and a boss are worth beside each other.</param>
/// <param name="ModsAt">As many mods as an attack of so many stars has: a normal one, an elite, a boss.</param>
/// <param name="Chance">Each one's own share is so much more or less.</param>
/// <param name="StarsFrom">With one star a starred mod does so many times as much.</param>
/// <param name="StarsAdd">And with five so much more; between them the later stars add the most.</param>
/// <param name="BossAlways">Every boss has this starred mod, whatever else.</param>
/// <param name="Length">What an ordinary squad needs for a fight that isn't the last.</param>
/// <param name="Costs">What such a fight takes of the squad's HP.</param>
/// <param name="Rest">What everybody who stands gets back after a fight, of all their HP.</param>
/// <param name="LastHits">The last fight would just be the end of an ordinary squad. So hard do its foes really hit.</param>
public sealed record FoeNumbers(
    Key<FoeNumbers> Key,
    Seq<int> HowMany,
    Seq<Share> Worth,
    Seq<Star> ModsAt,
    AnyShare Chance,
    Share StarsFrom,
    Share StarsAdd,
    Key<FoeMod> BossAlways,
    Time Length,
    Share Costs,
    Share Rest,
    Share LastHits) : IRow<FoeNumbers>
{
    /// <summary>What a starred mod does with so many: 165% with three.</summary>
    public Share With(Star star)
    {
        const int most = 8; // half stars above one
        int above = star.Halves - Star.Of(1).Halves;
        return StarsFrom + new Share(Rounding.Divide((Int128)StarsAdd.Parts * above * above, most * most));
    }
}
