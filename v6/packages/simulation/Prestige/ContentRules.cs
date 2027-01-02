using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Stock;

namespace Misfits.Prestige;

/// <summary>What must be true of the ladder and of what earns Prestige, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<Rung>(OfRung);
        to.Check<Tier>(OfTier);
        to.Check<BuildingKind>((reading, building) =>
        [
            .. building.Can.OfType<GivesPrestige>().Any(gives => gives.ByTier.Count != BuildingKind.PlayedTiers) ? [$"it needs its Prestige at each of {BuildingKind.PlayedTiers} tiers."] : Array.Empty<string>(),
            .. building.Can.OfType<EarnsPrestige>().Any() && !building.Jobs.Any(job => job.IsWork) ? ["nobody can work there, so it earns nothing."] : Array.Empty<string>(),
        ]);
    }

    private static IEnumerable<string> OfRung(Reading reading, Rung rung)
    {
        if (rung.At <= Amount.Zero) yield return "it must ask for some Prestige.";
        if (rung.Gives.Count == 0 && rung.Opens.Count == 0 && rung.OpensTiers.Count == 0 && !rung.OpensCourting) yield return "it gives nothing, and opens nothing.";
        if (rung.Gives.Any(gift => gift is not (GiveItem or AddCovered or Gain))) yield return "a rung gives items, finds and goods, and nothing else.";
        if (rung.Opens.FirstOrDefault(building => reading.Defs<Rung>().Any(other => other != rung && other.Opens.Contains(building))) is { Name: not null } twice) yield return $"another one opens {twice}, too.";
        foreach (TierOfBuilding tier in rung.OpensTiers.AsEnumerable())
        {
            if (tier.Tier < 2 || tier.Tier > reading.Def(tier.Building).HighestTier) yield return $"{tier.Building} is never raised to tier {tier.Tier}.";
            if (reading.Defs<Rung>().Any(other => other != rung && other.OpensTiers.Contains(tier))) yield return $"another one opens tier {tier.Tier} of {tier.Building}, too.";
        }
        if (reading.Defs<Rung>().Any(other => other != rung && other.At == rung.At)) yield return $"another one is at {rung.At}, too.";
    }

    private static IEnumerable<string> OfTier(Reading reading, Tier tier)
    {
        if (tier.Order == 0 != tier.From is null) yield return "the first tier, and only that, begins with nothing.";
        if (reading.Defs<Tier>().Count(other => other.Order == tier.Order) != 1) yield return $"two have the order {tier.Order}.";
        if (tier.From is { } from && reading.Defs<Tier>().FirstOrDefault(other => other.Order == tier.Order - 1)?.From is { } before && reading.Def(before).At >= reading.Def(from).At) yield return "it begins lower than the one before.";
    }
}
