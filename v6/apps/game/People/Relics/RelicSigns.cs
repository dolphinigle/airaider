using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.People.Relics;

/// <summary>How a number that a relic changes is drawn and written.</summary>
internal static class RelicSigns
{
    public static string Of(NumberView number) => number.Of switch
    {
        NumberOf.Building => Signs.Of(new Key<BuildingKind>(number.Key)),
        NumberOf.Own => number.Key is "hp" or "damage" or "morale" or "terror" ? Signs.Numbers + number.Key : "relic-effects/" + number.Key,
        _ => Signs.Skills + number.Key,
    };

    /// <summary>"+0.9", or "+29%".</summary>
    public static string Says(Amount plus, Share share) => plus == Amount.Zero ? Numbers.Percent(share) : (plus > Amount.Zero ? "+" : "") + Numbers.Fine(plus);
}
