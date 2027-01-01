using Godot;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Tree;

/// <summary>A line of the tree: from a point or from buildings to those that come after them.</summary>
internal sealed record TreeLine
{
    /// <summary>At the flag in the middle. None: it comes from buildings.</summary>
    public Vector2? From { get; init; }
    public string[] Before { get; init; } = [];
    public required string[] To { get; init; }
    /// <summary>The column of the upright line they share, or the row of the level one. None: straight.</summary>
    public float? RailDown { get; init; }
    public float? RailAcross { get; init; }
}

/// <summary>Where each building stands on the tree's page, in columns and rows, and what leads to what. The accepted layout (point 4168), from E-0685's mock; no line runs through a building it doesn't belong to (point 2802).</summary>
internal static class TreePlan
{
    /// <summary>The page the places are measured on.</summary>
    public static readonly Vector2 Page = new(1458, 1034);
    public static readonly Vector2 Flag = new(726, 500);
    /// <summary>From here the line of Prestige goes down to the banner.</summary>
    public const float PrestigeRail = 386;

    public static readonly IReadOnlyDictionary<string, Vector2> Places = new Dictionary<string, Vector2>
    {
        ["dormitory"] = new(2f, 3.1f),
        ["mess-hall"] = new(1f, .9f),
        ["infirmary"] = new(0f, .9f),
        ["tavern"] = new(1f, 2f),
        ["common-room"] = new(0f, 2f),
        ["bathhouse"] = new(1f, 3.1f),
        ["laundry"] = new(0f, 3.1f),
        ["library"] = new(4f, .05f),
        ["garden"] = new(5f, .05f),
        ["museum"] = new(6f, .05f),
        ["tournament-grounds"] = new(7f, .05f),
        ["guild-hall"] = new(4f, 1.15f),
        ["salon"] = new(5f, 1.15f),
        ["armory"] = new(6f, 1.15f),
        ["port"] = new(7f, 1.15f),
        ["zoo"] = new(5f, 2.25f),
        ["colosseum"] = new(6f, 2.25f),
        ["gate"] = new(3.6f, 3.5f),
        ["kitchen"] = new(9f, .05f),
        ["brewery"] = new(9f, 1.15f),
        ["pasture"] = new(9f, 2.25f),
        ["farm"] = new(9f, 3.35f),
        ["tailor"] = new(10f, 1.15f),
        ["apothecary"] = new(11f, 1.15f),
        ["scriptorium"] = new(10f, 2.25f),
        ["alchemy-lab"] = new(10f, 3.35f),
        ["work-yard"] = new(9f, 4.75f),
        ["mine"] = new(10f, 4.75f),
        ["smithy"] = new(11f, 4.75f),
        ["hunter-s-lodge"] = new(9f, 5.85f),
        ["workshop"] = new(10f, 5.85f),
        ["shrine"] = new(9f, 6.95f),
        ["mage-tower"] = new(10f, 6.95f),
        ["atelier"] = new(9f, 8.05f),
        ["war-room"] = new(3.85f, 5.75f),
        ["contracts-office"] = new(3.3f, 6.95f),
        ["arsenal"] = new(4.4f, 6.95f),
        ["market"] = new(5.65f, 5.75f),
        ["embassy"] = new(5.65f, 6.95f),
        ["reliquary"] = new(6.7f, 5.75f),
        ["warehouse"] = new(6.7f, 6.95f),
        ["inn"] = new(7.75f, 5.75f),
        ["training-ground"] = new(7.75f, 6.95f),
        ["mail-room"] = new(6.7f, 8.15f),
        ["holiday-room"] = new(7.75f, 8.15f),
        ["prison"] = new(2f, 4.463f),
        ["captive-market"] = new(1f, 4.463f),
        ["broker-s-hall"] = new(0f, 4.463f),
        ["training-pit"] = new(2f, 5.61f),
        ["pillory-hall"] = new(0f, 6.963f),
        ["watchtower"] = new(1f, 6.963f),
        ["torture-chamber"] = new(2f, 6.963f),
        ["captive-yard"] = new(0f, 8.315f),
        ["thrall-mess"] = new(1f, 8.315f),
        ["discipline-yard"] = new(2f, 8.315f),
    };

    public static readonly IReadOnlyList<TreeLine> Lines =
    [
        new() { From = new(726, 526), To = ["dormitory"], RailDown = 2.75f },
        new() { Before = ["dormitory"], To = ["mess-hall", "tavern", "bathhouse"], RailDown = 1.5f },
        new() { Before = ["mess-hall", "tavern", "bathhouse"], To = ["infirmary", "common-room", "laundry"], RailDown = 0.5f },
        new() { From = new(726, 386), To = ["library", "garden", "guild-hall", "salon", "zoo"], RailDown = 4.5f },
        new() { From = new(726, 386), To = ["museum", "tournament-grounds", "armory", "port", "colosseum"], RailDown = 6.5f },
        new() { From = new(726, 438), To = ["gate"] },
        new() { From = new(726, 490), To = ["farm"], RailDown = 8.3f },
        new() { Before = ["farm"], To = ["kitchen", "brewery", "pasture", "tailor", "scriptorium", "alchemy-lab"], RailDown = 9.5f },
        new() { Before = ["tailor"], To = ["apothecary"] },
        new() { From = new(726, 510), To = ["work-yard"], RailDown = 8.3f },
        new() { Before = ["work-yard"], To = ["mine", "hunter-s-lodge", "workshop", "shrine", "mage-tower", "atelier"], RailDown = 9.5f },
        new() { Before = ["mine"], To = ["smithy"] },
        new() { From = new(704, 500), To = ["war-room"], RailAcross = 5.148f },
        new() { Before = ["war-room"], To = ["contracts-office", "arsenal"], RailAcross = 6.4f },
        new() { From = new(744, 500), To = ["market", "inn", "reliquary"], RailAcross = 5.148f },
        new() { Before = ["market"], To = ["embassy"] },
        new() { Before = ["inn"], To = ["training-ground", "mail-room", "holiday-room"], RailDown = 7.225f },
        new() { Before = ["reliquary"], To = ["warehouse"] },
        new() { From = new(726, 542), To = ["prison"] },
        new() { Before = ["prison"], To = ["captive-market"] },
        new() { Before = ["captive-market"], To = ["broker-s-hall"] },
        new() { Before = ["prison"], To = ["training-pit"] },
        new() { Before = ["training-pit"], To = ["pillory-hall", "watchtower", "torture-chamber"], RailAcross = 6.417f },
        new() { Before = ["pillory-hall", "watchtower", "torture-chamber"], To = ["captive-yard", "thrall-mess", "discipline-yard"], RailAcross = 7.769f },
    ];

    /// <summary>The place of each family's name: up to the next sign, or to the edge of the page.</summary>
    public static readonly IReadOnlyDictionary<BuildFamily, Rect2> Names = new Dictionary<BuildFamily, Rect2>
    {
        [BuildFamily.Morale] = new(26, 36, 214, 56),
        [BuildFamily.Farmland] = new(1228, 40, 224, 56),
        [BuildFamily.Industry] = new(1228, 905, 224, 56),
        [BuildFamily.Prestige] = new(858, 290, 224, 56),
        [BuildFamily.Quests] = new(392, 888, 246, 56),
        [BuildFamily.Others] = new(640, 905, 170, 56),
        [BuildFamily.Thralls] = new(40, 650, 204, 56),
    };

    /// <summary>The blank places between the families, each with its woodcut (point 2808). No sign, name or line comes near them.</summary>
    public static readonly IReadOnlyList<(string Woodcut, Rect2 Where)> Woodcuts =
    [
        ("tree-hearth", new(246, 14, 236, 326)), ("tree-castle", new(968, 20, 114, 262)), ("tree-windmill", new(1332, 266, 122, 256)), ("tree-forge", new(1328, 655, 128, 240)),
        ("tree-dungeon", new(368, 600, 98, 130)), ("tree-ship", new(842, 352, 212, 128)), ("tree-wagon", new(838, 518, 218, 92)), ("tree-logs", new(1208, 966, 118, 62)),
        ("tree-compass", new(372, 950, 262, 80)), ("tree-leaves", new(4, 474, 360, 18)), ("tree-leaves-short", new(1088, 501, 236, 22)),
        ("tree-leaves-tall", new(1058, 626, 26, 404)), ("tree-leaves-tall-short", new(655, 640, 27, 250)),
    ];

    public static Vector2 At(string building) => At(Places[building]);
    public static Vector2 At(Vector2 place) => new(Across(place.X), Down(place.Y));
    public static float Across(float column) => 64 + column * 120.3f;
    public static float Down(float row) => 60 + row * 108;
}
