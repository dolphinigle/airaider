using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Items;

/// <summary>What must be true of items, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<ItemKind>(OfKind);
        to.Check<Rarity>((reading, rarity) => !Star.All.SequenceEqual(rarity.Odds.Keys) ? ["it needs its odds in a chest of each star."]
            : reading.Defs<Rarity>().Count(other => other.Order == rarity.Order) != 1 ? ["another one is as rare."] : []);
        to.Check<ItemNumbers>((reading, numbers) =>
        [
            .. reading.Defs<BattleItem>().Max(item => item.Tier) == numbers.BattleItemWork.Count ? Array.Empty<string>() : ["\"battleItemWork\" needs one for each tier of battle items."],
            .. reading.Defs<ItemKind>().Any(item => item.Found.Any(found => found.Rarity == numbers.FirstGift)) ? Array.Empty<string>() : [$"nothing is found as {numbers.FirstGift}."],
        ]);
        to.Check<GiveItem>((reading, give) => Inventory.IsOne(reading.Def(give.Item), new(give.Item, give.Star, give.Skill)) ? [] : [$"{give.Item} doesn't come so: with these stars, for this skill or for none."]);
        to.Check<BattleItem>(OfBattleItem);
        to.Check<UpgradeKind>((reading, upgrade) =>
            OpensBattleItems(reading, upgrade) && upgrade is { Group: UpgradeGroup.Special, NeedsBlueprint: false } && !reading.Defs<BattleItem>().Any(item => item.UnlockedBy == upgrade.Key)
                ? ["no battle item comes with it."]
                : []);
    }

    private static IEnumerable<string> OfKind(Reading reading, ItemKind item)
    {
        int forms = Math.Max(1, item.Stars.Count);
        if (item.Worths.Count != forms || item.Rarities.Count != forms) yield return $"it comes in {item.Stars.Count} stars and has {item.Worths.Count} worths and {item.Rarities.Count} rarities.";
        foreach (string rarity in item.Found.Where(found => found.Stars.Any(star => !item.Stars.Contains(star))).Select(found => found.Rarity.Name)) yield return $"as {rarity} it has stars it doesn't come in.";
        if (item.Stars.Count == 0 && item.Does is RaisesStar or TeachesSkill or HealsWound) yield return "what it does goes by its stars, and it has none.";
        if (item is { NamesSkill: not NamesSkill.Never, Does: not UseOnSkill }) yield return "it names a skill, and what it does isn't about one.";
        if (item.Does is RaisesStar { Which: Which.Random }) yield return "whose star rises is not left to chance.";
    }

    private static IEnumerable<string> OfBattleItem(Reading reading, BattleItem item)
    {
        if (item.Goods.Count == 0) yield return "it takes no goods.";
        if (item.OnlyFor is { } skill && reading.Def(skill).Group != SkillGroup.Combat) yield return $"{skill} is not for fighting.";
        if (item.UnlockedBy is { } by && (reading.Def(by).Tier != item.Tier || !OpensBattleItems(reading, reading.Def(by)))) yield return $"{by} is of another tier, or its building has no battle items.";
    }

    private static bool OpensBattleItems(Reading reading, UpgradeKind upgrade) => reading.Def(upgrade.Building).Can.OfType<OpensBattleItems>().Any();
}
