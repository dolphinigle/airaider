using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Items;

/// <summary>What must be true of items, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<ItemKind>((_, item) => item.Worths.Count != Math.Max(1, item.Stars.Count) ? [$"it comes in {item.Stars.Count} stars and has {item.Worths.Count} worths."] : []);
        to.Check<BattleItem>(OfBattleItem);
        to.Check<UpgradeKind>((reading, upgrade) =>
            OpensBattleItems(reading, upgrade) && upgrade is { Group: UpgradeGroup.Special, NeedsBlueprint: false } && !reading.Defs<BattleItem>().Any(item => item.UnlockedBy == upgrade.Key)
                ? ["no battle item comes with it."]
                : []);
    }

    private static IEnumerable<string> OfBattleItem(Reading reading, BattleItem item)
    {
        if (item.Goods.Count == 0) yield return "it takes no goods.";
        if (item.OnlyFor is { } skill && reading.Def(skill).Group != SkillGroup.Combat) yield return $"{skill} is not for fighting.";
        if (item.UnlockedBy is { } by && (reading.Def(by).Tier != item.Tier || !OpensBattleItems(reading, reading.Def(by)))) yield return $"{by} is of another tier, or its building has no battle items.";
    }

    private static bool OpensBattleItems(Reading reading, UpgradeKind upgrade) => reading.Def(upgrade.Building).Can.OfType<OpensBattleItems>().Any();
}
