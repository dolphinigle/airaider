using System.Globalization;
using System.Text.RegularExpressions;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;

namespace Misfits.Content;

/// <summary>Turns a line of the game into the player's words.</summary>
public sealed partial class Teller(Texts texts)
{
    private readonly Dictionary<Type, Func<Reading, Said, string?>> _inBigFiles = [];

    /// <summary>With all words of a language, also those that lie in the big files: an epithet, the title of a story.</summary>
    public static Teller Of(string contentFolder, string language)
    {
        Teller teller = new(Texts.Read(contentFolder, language));
        EpithetWords epithets = new(contentFolder, language, teller);
        EventWords stories = new(contentFolder, language);
        teller.Learn<OwnEpithet>((reading, own) => reading.EpithetsOf(own.Unit).FirstOrDefault(earned => earned.Epithet == own.Epithet) is { } earned ? epithets.NameOf(reading, earned.Name) : null);
        teller.Learn<StoryTitle>((reading, title) => reading.NewsStory(title.Story) is { } story ? story.InWords?.Title ?? stories.StoryOf(story.Event, story.Story)?.Title : null);
        return teller;
    }

    /// <summary>A text that is missing shows its key, so it is seen and can be mended; the check finds it before that.</summary>
    public string Tell(Reading reading, Line line) => TellWith(reading, line);

    /// <summary>Before a game is open: the title, the menu, the list of saves. Whatever stands in such a line may not need the game.</summary>
    public string Tell(Line line) => TellWith(null, line);

    public string Says(Reading reading, Said said) => SaysWith(reading, said);

    /// <param name="says">None: it has no words there, and is said as the rules say it.</param>
    private void Learn<T>(Func<Reading, T, string?> says) where T : Said => _inBigFiles.Add(typeof(T), (reading, said) => says(reading, (T)said));

    private string TellWith(Reading? reading, Line line)
    {
        if (texts.Find(line.Key) is not { } text) return $"[{line.Key}]";
        return Hole().Replace(text, hole => Fill(reading, line, hole.Groups["name"].Value, hole.Groups["key"].Value) ?? hole.Value);
    }

    /// <summary>{name}, or {kind:key} for the name of something in content.</summary>
    [GeneratedRegex(@"\{(?<name>[A-Za-z-]+)(:(?<key>[a-z0-9/-]+))?\}")]
    internal static partial Regex Hole();

    private string? Fill(Reading? reading, Line line, string name, string key)
    {
        if (key.Length > 0) return SaysWith(reading, Needed(reading, name).Named(name, key));
        foreach (Slot slot in line.With)
            if (slot.Name == name) return SaysWith(reading, slot.Said);
        return null;
    }

    private string SaysWith(Reading? reading, Said said) => said switch
    {
        Word word => word.Text,
        Number number => InTenths(number.Amount),
        Percentage percentage => InShort(percentage.Share.Parts, Share.Whole / 100) + "%",
        Phrase phrase => TellWith(reading, phrase.Line),
        _ => _inBigFiles.GetValueOrDefault(said.GetType())?.Invoke(Needed(reading, said.GetType().Name), said) ?? SaysWith(reading, Needed(reading, said.GetType().Name).Plainly(said)),
    };

    private static Reading Needed(Reading? reading, string what) => reading ?? throw new InvalidOperationException($"'{what}' in a text needs an open game.");

    /// <summary>1,234.5, as on the screens (D-1103 point 4791): what would round to 0 reads &lt;0.1.</summary>
    private static string InTenths(Amount amount)
    {
        decimal tenths = Math.Round((decimal)amount.Hundredths / 100, 1, MidpointRounding.AwayFromZero);
        return tenths != 0 || amount == Amount.Zero ? tenths.ToString("#,0.#", CultureInfo.InvariantCulture) : amount > Amount.Zero ? "<0.1" : "-<0.1";
    }

    /// <summary>1,234.5: no empty places behind the point.</summary>
    private static string InShort(long parts, int whole) => ((decimal)parts / whole).ToString("#,0.###", CultureInfo.InvariantCulture);
}
