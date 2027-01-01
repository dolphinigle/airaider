using Godot;

namespace Misfits.Game.Kit;

/// <summary>The six sizes of writing, in the pixels of a 1920 x 1080 screen; the last three are the newspaper's: its own title, and the headlines of a year's page, by how loud a story is.</summary>
public enum TextSize { Small = 18, Plain = 22, Strong = 26, Heading = 32, Title = 42, Key = 56, Masthead = 88, Headline = 128, Shout = 164 }

/// <summary>How dark and wide the letters are.</summary>
public enum Weight { Plain = 500, Bold = 700, Heavy = 800 }

/// <summary>The one font (D-1103 point 2770).</summary>
public static class Type
{
    private const string Folder = "res://fonts/merriweather/";
    private static readonly Dictionary<(Weight, bool), Font> Made = [];

    public static Font Of(Weight weight, bool isSlanted = false)
    {
        if (Made.TryGetValue((weight, isSlanted), out Font? made)) return made;
        TextServer writing = TextServerManager.GetPrimaryInterface();
        return Made[(weight, isSlanted)] = new FontVariation
        {
            BaseFont = GD.Load<FontFile>(Folder + (isSlanted ? "Merriweather-Italic[opsz,wdth,wght].ttf" : "Merriweather[opsz,wdth,wght].ttf")),
            VariationOpentype = new() { [writing.NameToTag("wght")] = (int)weight, [writing.NameToTag("wdth")] = 100, [writing.NameToTag("opsz")] = 18 },
            // Digits of one height; and of one width, so that a number that counts up doesn't tremble.
            OpentypeFeatures = new() { [writing.NameToTag("lnum")] = 1, [writing.NameToTag("tnum")] = 1 },
        };
    }
}
