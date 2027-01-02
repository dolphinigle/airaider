using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Items;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>Which woodcut stands for a piece of loot.</summary>
internal static class LootSigns
{
    // The woodcuts are older than the last names of the items.
    private static readonly Dictionary<string, string> Renamed = new()
    {
        ["add-craft-skill"] = "add-a-craft-skill",
        ["add-fighting-skill"] = "add-a-fighting-skill",
        ["attribute-trade"] = "trade-attributes",
        ["book-of-any-skill"] = "skill-training",
        ["book-of-random-skill"] = "random-skill-training",
        ["book-of-skill"] = "skill-training",
        ["forget-skill"] = "remove-a-skill",
        ["raise-any-skill"] = "raise-a-random-skill",
        ["raise-main-skill"] = "raise-the-best-skill",
        ["raise-skill"] = "raise-a-random-skill",
        ["risky-star"] = "risky-star-raise",
        ["star-raise"] = "raise-a-star",
    };

    /// <summary>As it stands on its card.</summary>
    public static Gain GainOf(LootView loot) => new("icons/" + Of(loot), loot.Name, loot.Rarity is { } rarity ? Colours.Rarity(StarsOf(rarity)) : Colours.Gilt, loot.HowMuch, loot.Star);

    public static string Of(LootView loot) => loot.Kind switch
    {
        LootKind.Gold => "company-numbers/gold",
        LootKind.Goods => "goods/" + loot.Key,
        LootKind.Item => "prizes-and-items/" + Renamed.GetValueOrDefault(loot.Key, loot.Key),
        LootKind.Relic => "menus-and-layers/relics",
        LootKind.Chest => "prizes-and-items/lootbox",
        LootKind.Recruit => "prizes-and-items/recruit",
        _ => "prizes-and-items/captive",
    };

    /// <summary>Which of the five colours: "epic-plus" has epic's.</summary>
    public static int StarsOf(Key<Rarity> rarity) => rarity.Name.Split('-')[0] switch { "common" => 1, "uncommon" => 2, "rare" => 3, "epic" => 4, _ => 5 };
}
