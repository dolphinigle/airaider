using Godot;

namespace Misfits.Game.Kit;

/// <summary>The interface's pieces in colour (Kit/printed): the things of the top bar, the unit cards, the papers of people. They are drawn as they are; what is written on them is live text.</summary>
public static class Printed
{
    private const string Folder = "res://Kit/printed/";
    private static readonly string[] Names =
    [
        "bar", "leaf", "shield", "coin", "gem", "sun", "pair", "chain", "cage", "swords", "plaster", "sad", "wheel",
        "card-1", "card-1h", "card-2", "card-2h", "card-3", "card-3h", "card-4", "card-4h", "card-5",
        "paper-merc", "paper-thrall", "paper-captive", "clip", "seal", "ring", "square",
        "cheer-left", "cheer-right", "garland", "goal-sun", "goals-foot", "tree-hearth", "tree-windmill", "tree-forge", "tree-dungeon", "tree-ship", "tree-wagon",
        "wax-pale", "link-front", "link-side",
        "ink", "hand", "stamp", "disc", "box-ribbon",
        "scribe-week", "scribe-0", "scribe-1", "scribe-2", "scribe-3", "scribe-4", "scribe-5", "scribe-6", "scribe-7", "scribe-8", "scribe-9",
        "old-paper", "old-paper-year", "parchment", "cat", "sign", "pennant", "medallion", "plate", "ribbon-blue", "ribbon-cream",
        "divider-coins", "divider-castle", "divider-tools", "divider-cart", "divider-chain", "divider-book", "divider-logs", "divider-down",
        "fortune-wheel", "fortune-procession", "button-open", "ruler", "page-line",
        "scene-tavern", "scene-castle", "scene-forest", "scene-dog", "scene-gate", "scene-road", "scene-yard",
    ];
    /// <summary>Only for the pages on which a company is chosen.</summary>
    private static readonly string[] OfNewCompany =
    [
        "arrow", "attribute-card", "board", "button-main", "cloth", "cloth-hover", "cloth-picked", "cream-button", "crown-ribbon", "cushion", "die", "frame-gilt", "green-button",
        "head-frame", "head-frame-hover", "head-frame-picked", "map-sheet", "name-sheet", "points-plaque", "pot", "pot-dye", "rays", "ribbon", "roll-plate", "sheet-attributes", "sheet-skills",
        "tag-green", "tag-red", "tile", "tile-picked", "trait-empty", "trait-slip", "trash",
    ];
    private static readonly Dictionary<string, Texture2D> Made = [];

    public static Texture2D Of(string name) => Made.TryGetValue(name, out Texture2D? made) ? made : Made[name] = Read(name);

    /// <summary>All of them beside the game, before the first is asked for.</summary>
    public static Task ReadAll() => ReadAll(Names);

    /// <summary>"company/arrow" and its like, while the title is looked at.</summary>
    public static Task ReadNewCompany() => ReadAll([.. OfNewCompany.Select(name => "company/" + name).Where(name => !Made.ContainsKey(name))]);

    /// <summary>The company has begun: they are needed no more.</summary>
    public static void ForgetNewCompany()
    {
        foreach (string name in OfNewCompany) Made.Remove("company/" + name);
    }

    private static async Task ReadAll(string[] names)
    {
        Texture2D[] all = await Task.WhenAll(names.Select(name => Beside.Make(() => Read(name))));
        foreach ((string name, Texture2D printed) in names.Zip(all)) Made.TryAdd(name, printed);
    }

    // Large enough for a 4K screen; its smaller copies keep it clean on a small one.
    private static ImageTexture Read(string name)
    {
        using Image printed = GD.Load<Image>($"{Folder}{name}.webp");
        printed.GenerateMipmaps();
        return ImageTexture.CreateFromImage(printed);
    }
}
