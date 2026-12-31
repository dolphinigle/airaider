using Misfits.Core;

namespace Misfits.Fort;

/// <summary>What must be true of buildings and upgrades, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<BuildingKind>(OfBuilding);
        to.Check<UpgradeKind>(OfUpgrade);
        to.Check<FortNumbers>((_, fort) => OfNumbers(fort));
    }

    private static IEnumerable<string> OfNumbers(FortNumbers fort)
    {
        if (fort.Columns < 1 || fort.Lowest > Spot.Ground || fort.Highest < Spot.Ground || fort.GoldPerFloor <= Amount.Zero) yield return "a fort has a ground with places, and no place is given away.";
        if (fort.GoldLevels is not { Gold.Count: > 0, HoldsFrom: > 0, Most: > 0 and < 40 }) yield return "gold levels have a first price and come to an end.";
        if (fort.Tiles.FromStart < 1 || fort.Tiles.First <= Amount.Zero) yield return "a building begins with a tile, and the next one has a price.";
    }

    private static IEnumerable<string> OfBuilding(Reading reading, BuildingKind building)
    {
        if (!Reached(reading).Contains(building.Key)) yield return "nobody can ever build it: what it needs waits for it, or for what nobody can build.";
        if (building.Jobs.Select(job => job.Name).Distinct().Count() < building.Jobs.Count) yield return "two of its jobs have the same name.";
        if (building.HasGoldLevels && building.EachTier.Count == 0) yield return "a gold level raises what a tier raises, and that is nothing here.";
        foreach (FromTier from in building.FromTiers.Where(from => from.Tier < 2 || from.Tier > building.HighestTier)) yield return $"it never reaches tier {from.Tier}, or begins with it.";
    }

    private static IEnumerable<string> OfUpgrade(Reading reading, UpgradeKind upgrade)
    {
        BuildingKind building = reading.Def(upgrade.Building);
        bool usesGood = upgrade.Group is UpgradeGroup.Makes or UpgradeGroup.WorkToggle or UpgradeGroup.NeedToggle;
        if (!upgrade.Key.Name.StartsWith($"{building.Key}/", StringComparison.Ordinal)) yield return $"its key has to begin with \"{building.Key}/\".";
        if (usesGood != upgrade.Good is not null) yield return usesGood ? "it says no good." : $"a good says nothing for {upgrade.Group}.";
        if ((upgrade.Group == UpgradeGroup.Seat) != building.Jobs.Any(job => job.Name == upgrade.Job)) yield return $"a seat says at which job of {building.Key}, and nothing else does.";
        if (upgrade.LaterTiers.Append(upgrade.Tier).Any(tier => tier < 1 || tier > building.HighestTier)) yield return $"{building.Key} never reaches one of its tiers.";
        if (upgrade.After is { } after && reading.Def(after).Building != building.Key) yield return $"{after} is of another building.";
        if (upgrade.Group == UpgradeGroup.Supplies && upgrade.Tier is < BuildingKind.PlayedTiers - 1 or > BuildingKind.PlayedTiers) yield return $"no supplies are called anything at tier {upgrade.Tier}.";
        if (!upgrade.IsEndless && upgrade.Costs.Count != upgrade.Copies || upgrade.Costs.Count == 0) yield return $"it has {upgrade.Costs.Count} prices for {upgrade.Copies}.";
    }

    /// <summary>Everything that can stand one day, when a company starts with what every company has.</summary>
    private static HashSet<Key<BuildingKind>> Reached(Reading reading)
    {
        HashSet<Key<BuildingKind>> reached = [];
        while (reading.Defs<BuildingKind>().Where(building => !reached.Contains(building.Key) && (building.FromStart || building.Needs.All(any => any.Any(reached.Contains)))).ToList() is { Count: > 0 } next)
            reached.UnionWith(next.Select(building => building.Key));
        return reached;
    }
}
