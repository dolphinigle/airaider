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
        "cheer-left", "cheer-right", "garland", "goal-sun", "goals-foot", "tree-hearth", "tree-castle", "tree-windmill", "tree-forge", "tree-dungeon", "tree-ship", "tree-wagon", "tree-logs", "tree-compass", "tree-leaves", "tree-leaves-short", "tree-leaves-tall", "tree-leaves-tall-short",
        "wax-pale", "link-front", "link-side",
        "ink", "hand", "stamp", "disc", "box-ribbon",
        "scribe-week", "scribe-0", "scribe-1", "scribe-2", "scribe-3", "scribe-4", "scribe-5", "scribe-6", "scribe-7", "scribe-8", "scribe-9",
        "old-paper", "old-paper-year", "parchment", "cat", "sign", "pennant", "medallion", "plate", "ribbon-blue", "ribbon-cream",
        "divider-coins", "divider-castle", "divider-tools", "divider-cart", "divider-chain", "divider-book", "divider-logs", "divider-down",
        "fortune-wheel", "fortune-procession", "button-open", "ruler", "page-line",
        "scene-tavern", "scene-castle", "scene-forest", "scene-dog", "scene-gate", "scene-road", "scene-yard",
    ];
    private static readonly Dictionary<string, Texture2D> Made = [];

    public static Texture2D Of(string name) => Made.TryGetValue(name, out Texture2D? made) ? made : Made[name] = Read(name);

    /// <summary>All of them beside the game, before the first is asked for.</summary>
    public static async Task ReadAll()
    {
        Texture2D[] all = await Task.WhenAll(Names.Select(name => Beside.Make(() => Read(name))));
        foreach ((string name, Texture2D printed) in Names.Zip(all)) Made.TryAdd(name, printed);
    }

    // Large enough for a 4K screen; its smaller copies keep it clean on a small one.
    private static ImageTexture Read(string name)
    {
        using Image printed = GD.Load<Image>($"{Folder}{name}.webp");
        printed.GenerateMipmaps();
        return ImageTexture.CreateFromImage(printed);
    }
}
