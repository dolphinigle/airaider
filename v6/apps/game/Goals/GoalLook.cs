using Misfits.Core;
using Misfits.Records;

namespace Misfits.Game.Goals;

/// <summary>The pictures of a goal: its own woodcut, and for its seal the sign of what it teaches about.</summary>
internal static class GoalLook
{
    /// <summary>The points for making one's own person (point 3088).</summary>
    public const string Star = "goals/star";

    public static string WoodcutOf(Key<Goal> goal) => "goals/" + goal;

    public static string SignOf(Key<GoalFamily> family) => family.Name switch
    {
        "buildings" => "menus-and-layers/build",
        "captives" => "what-a-unit-is-or-does/captive",
        "efficiency" => "company-numbers/effectiveness",
        "factions" => "menus-and-layers/factions",
        "fortune" => "menus-and-layers/unknowns",
        "gold-and-the-market" => "menus-and-layers/market-menu",
        "items" => "menus-and-layers/items",
        "manpower" => "company-numbers/manpower",
        "morale" => "company-numbers/morale",
        "prestige" => "company-numbers/prestige",
        "production" => "menus-and-layers/goods",
        "quests" => "menus-and-layers/quests",
        "relics" => "menus-and-layers/relics",
        "side-quests" => "what-a-unit-is-or-does/wanted-by-a-side-quest",
        "thralls" => "what-a-unit-is-or-does/thrall",
        _ => throw new ArgumentOutOfRangeException(nameof(family), family, "No sign says what this is about."),
    };
}
