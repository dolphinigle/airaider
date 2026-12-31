using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>What must be true of needs and what meets them, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<Need>(OfNeed);
        to.Check<NeedItem>(OfItem);
        to.Check<UpgradeKind>(OfUpgrade);
    }

    private static IEnumerable<string> OfNeed(Reading reading, Need need)
    {
        if (need.Whose is not (Standing.Merc or Standing.Thrall)) yield return "only mercs and thralls have needs.";
        if (Buildings(reading, need.Key).Count() != 1) yield return "one building has to serve it.";
        if (!reading.Defs<NeedItem>().Any(item => item.Need == need.Key && item.Upgrade is null)) yield return "nothing meets it before an upgrade is bought.";
    }

    private static IEnumerable<string> OfItem(Reading reading, NeedItem item)
    {
        if (item.Upgrade is not { } by) yield break;
        UpgradeKind upgrade = reading.Def(by);
        if (upgrade.Group != UpgradeGroup.NeedToggle || upgrade.Good != item.Good || upgrade.Tier != item.Tier) yield return $"{by} is of another tier, uses another good, or is no toggle of a need.";
        if (!Buildings(reading, item.Need).Any(building => building.Key == upgrade.Building)) yield return $"{upgrade.Building} doesn't serve {item.Need}.";
    }

    private static IEnumerable<string> OfUpgrade(Reading reading, UpgradeKind upgrade) =>
        upgrade.Group == UpgradeGroup.NeedToggle && !reading.Defs<NeedItem>().Any(item => item.Upgrade == upgrade.Key) ? ["nothing in needs/items comes with it."] : [];

    private static IEnumerable<BuildingKind> Buildings(Reading reading, Key<Need> need) => reading.Defs<BuildingKind>().Where(building => building.Can.Contains(new Serves(need)));
}
