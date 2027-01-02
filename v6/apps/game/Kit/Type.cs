using Godot;

namespace Misfits.Game.Kit;

/// <summary>The six sizes of writing, in the pixels of a 1920 x 1080 screen; `Family` is the building tree's, for the names of its parts; the last three are the newspaper's: its own title, and the headlines of a year's page, by how loud a story is.</summary>
public enum TextSize { Small = 18, Plain = 22, Strong = 26, Heading = 32, Family = 38, Title = 42, Key = 56, Masthead = 88, Headline = 128, Shout = 164 }

/// <summary>How dark the letters are. The darkest are a little narrower: for names that lie free over a picture.</summary>
public enum Weight { Plain = 500, Bold = 700, Heavy = 800, Darkest = 900 }

/// <summary>The two fonts: one to read, one for titles and signs (D-1103 points 2770, 4465). What is set in which: docs/design/ui-language.md.</summary>
public static class Type
{
    private const string Folder = "res://fonts/merriweather/";
    private static readonly Dictionary<(Weight, bool), Font> Made = [];
    private static readonly Dictionary<Weight, Font> Signs = [];

    public static Font Of(Weight weight, bool isSlanted = false)
    {
        if (Made.TryGetValue((weight, isSlanted), out Font? made)) return made;
        TextServer writing = TextServerManager.GetPrimaryInterface();
        return Made[(weight, isSlanted)] = new FontVariation
        {
            BaseFont = GD.Load<FontFile>(Folder + (isSlanted ? "Merriweather-Italic[opsz,wdth,wght].ttf" : "Merriweather[opsz,wdth,wght].ttf")),
            VariationOpentype = new() { [writing.NameToTag("wght")] = (int)weight, [writing.NameToTag("wdth")] = weight == Weight.Darkest ? 87 : 100, [writing.NameToTag("opsz")] = 18 },
            OpentypeFeatures = EvenDigits(writing),
        };
    }

    /// <summary>How tall a capital of the signs' letters is, in shares of their size: less than the other font's .74.</summary>
    public const float SignCapital = .603f;

    /// <summary>Titles, banners, plates, signs, seals and big buttons; nothing one reads a sentence of.</summary>
    /// <param name="weight">Heavy for titles, bold for small headings.</param>
    public static Font Sign(Weight weight = Weight.Heavy)
    {
        if (Signs.TryGetValue(weight, out Font? made)) return made;
        TextServer writing = TextServerManager.GetPrimaryInterface();
        return Signs[weight] = new FontVariation
        {
            BaseFont = GD.Load<FontFile>("res://fonts/grenze/Grenze[wght].ttf"),
            VariationOpentype = new() { [writing.NameToTag("wght")] = (int)weight },
            OpentypeFeatures = EvenDigits(writing),
            // It has no Russian letters.
            Fallbacks = [Of(Weight.Heavy)],
        };
    }

    // Digits of one height; and of one width, so that a number that counts up doesn't tremble.
    private static Godot.Collections.Dictionary EvenDigits(TextServer writing) => new() { [writing.NameToTag("lnum")] = 1, [writing.NameToTag("tnum")] = 1 };
}
