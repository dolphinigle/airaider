using Misfits.Core;
using Misfits.Epithets;
using Misfits.Units;

namespace Misfits.Content;

/// <summary>What everybody is called for what they did. Written for each kind of person, 16 MB in all, so a name is taken from the disk when somebody earns it.</summary>
public sealed class EpithetWords(string contentFolder, string language, Teller teller)
{
    /// <summary>A file for each archetype, of a thrall for each disposition: "man/late-bloomer" has the names for each craft.</summary>
    internal const string Mercs = "epithets/mercs", Thralls = "epithets/thralls";
    /// <summary>Stands for the craft where the names go by none.</summary>
    internal const string AnyCraft = "any";

    private readonly BigWords _words = new(contentFolder, language);

    /// <summary>"Slow Simmer". None: the words are missing, which the check finds before a player does.</summary>
    public string? NameOf(Reading reading, Nickname name) => name switch
    {
        NicknameFromAi ai => ai.Says,
        NameInTheList listed => teller.Says(reading, reading.NameOf(listed.Epithet)),
        WrittenNickname written => _words.Find<Dictionary<string, string[]>>(FileOf(written.As, written.Voice), KeyOf(written.Gender, written.Names))?.GetValueOrDefault(written.Craft ?? AnyCraft)?[written.Number],
        _ => null,
    };

    internal static string FileOf(Standing standing, string voice) => $"{(standing == Standing.Thrall ? Thralls : Mercs)}/{voice}";
    internal static string KeyOf(Gender gender, string names) => $"{PeopleWords.NameOf(gender)}/{names}";
}
