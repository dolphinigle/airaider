using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Fort;

/// <summary>What must be true of buildings and upgrades, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<BuildingKind>(OfBuilding);
        to.Check<UpgradeKind>(OfUpgrade);
    }

    private static IEnumerable<string> OfBuilding(Reading reading, BuildingKind building)
    {
        if (!Reached(reading).Contains(building.Key)) yield return "nobody can ever build it: what it needs waits for it, or for what nobody can build.";
        if (building.Jobs.Select(job => job.Name).Distinct().Count() < building.Jobs.Count) yield return "two of its jobs have the same name.";
        foreach (FromTier from in building.FromTiers.Where(from => from.Tier < 2 || from.Tier > building.HighestTier)) yield return $"it never reaches tier {from.Tier}, or begins with it.";
        foreach (string fault in building.Raise.Prepend(building.Build).SelectMany(cost => Costs.FaultsOf(reading, cost))) yield return fault;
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
        if (!upgrade.IsEndless && upgrade.Costs.Count != upgrade.Copies || upgrade.Costs.Count == 0) yield return $"it has {upgrade.Costs.Count} prices for {upgrade.Copies}.";
        foreach (string fault in upgrade.Costs.SelectMany(cost => Costs.FaultsOf(reading, cost))) yield return fault;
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
