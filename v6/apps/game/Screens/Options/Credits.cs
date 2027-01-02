using System.Text.Json;
using Misfits.Core;
using Misfits.Game.Sound;

namespace Misfits.Game.Screens.Options;

/// <summary>Something in the game that somebody else made.</summary>
/// <param name="Part">What it stands under: "fonts".</param>
/// <param name="Source">Its page on the web.</param>
/// <param name="Text">The licence that has to come with the game: a file of the app, or "engine" for what Godot says itself.</param>
internal sealed record Credit(string Part, string Name, string By, string Licence, string Source, string? Text = null);

/// <summary>Who made what the game is made with. The music comes from its own table, the rest from credits.json.</summary>
internal static class Credits
{
    private const string TheRest = "res://Screens/Options/credits.json", Music = "music", Engine = "engine";

    /// <summary>Every part with what belongs to it, the music last, because it is the longest.</summary>
    public static Seq<IGrouping<string, Credit>> Of(IReadOnlyList<Recording> music) => JsonSerializer.Deserialize<Credit[]>(Godot.FileAccess.GetFileAsString(TheRest), JsonSerializerOptions.Web)!
        .Concat(music.OrderBy(piece => piece.Artist, StringComparer.OrdinalIgnoreCase).ThenBy(piece => piece.Title, StringComparer.OrdinalIgnoreCase).Select(piece => new Credit(Music, piece.Title, piece.Artist, piece.Licence, piece.Source)))
        .GroupBy(credit => credit.Part).ToSeq();

    public static Line NameOf(string part) => part switch
    {
        "made-with" => Line.Of("options/credit-parts/made-with"),
        "fonts" => Line.Of("options/credit-parts/fonts"),
        "sounds" => Line.Of("options/credit-parts/sounds"),
        Music => Line.Of("options/credit-parts/music"),
        _ => throw new ArgumentOutOfRangeException(nameof(part), part, "credits.json names a part that has no name."),
    };

    /// <summary>The whole licence, a paragraph at a time.</summary>
    public static IEnumerable<string> LicenceOf(Credit credit) =>
        (credit.Text == Engine ? OfEngine() : Godot.FileAccess.GetFileAsString(credit.Text)).ReplaceLineEndings("\n").Split("\n\n", StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

    /// <summary>Godot's own, and those of everything inside it.</summary>
    private static string OfEngine()
    {
        IEnumerable<string> parts = Godot.Engine.GetCopyrightInfo().Select(part => part["name"].AsString() + "\n" + string.Join("\n", part["parts"].AsGodotArray<Godot.Collections.Dictionary>()
            .Select(piece => string.Join("\n", piece["copyright"].AsStringArray().Select(who => "© " + who)) + "\n" + piece["license"].AsString())));
        IEnumerable<string> licences = Godot.Engine.GetLicenseInfo().Select(licence => licence.Key.AsString() + "\n\n" + licence.Value.AsString());
        return string.Join("\n\n", [Godot.Engine.GetLicenseText(), .. parts, .. licences]);
    }
}
