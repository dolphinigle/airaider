using Misfits.Core;

namespace Misfits.Relics;

/// <summary>What must be true of relics, beyond their form.</summary>
internal static class ContentRules
{
    // A half star shows the thing of the star below, one star that of two.
    private static readonly int[] Stars = [2, 3, 4, 5];

    public static void Add(Registry to)
    {
        to.Check<RelicEffect>((reading, effect) => Stars
            .Where(star => !reading.Defs<RelicThing>().Any(relic => relic.Effect == effect.Key && relic.Star == star))
            .Select(star => $"there is no relic for it at {star} stars."));
        to.Check<RelicThing>((_, relic) => Stars.Contains(relic.Star) ? [] : ["relics have 2 to 5 whole stars."]);
        to.Check<RelicEffect>((_, effect) => effect.Bonuses.Any(row => row.Whom is not null || row.When.Count > 0) ? ["it is for who carries it: no \"whom\", and \"when\" stands in \"serves\"."] : []);
        to.Check<RelicNumbers>((_, numbers) => Star.All.SequenceEqual(numbers.HowMany.Keys) && numbers.HowMany.Values.All(odds => odds.Count == numbers.Places)
            ? [] : ["\"howMany\" needs a row for each star, with as many numbers as there are places."]);
    }
}
