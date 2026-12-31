using Misfits.Core;
using Misfits.Units;

namespace Misfits.Content;

/// <summary>Finds what is missing among the big words, and what is there for nobody. Each kind says which files it wants, and what must be in them.</summary>
public abstract class WordsCheck
{
    private readonly string _language;
    private readonly List<Fault> _faults = [];
    private readonly HashSet<string> _files = [];

    private protected WordsCheck(Rules rules, string contentFolder, string language)
    {
        _language = language;
        Reading = rules.Read(rules.Start(0));
        Words = new(contentFolder, language);
        About = new(contentFolder, BigWords.About);
    }

    private protected Reading Reading { get; }
    private protected BigWords Words { get; }
    private protected BigWords About { get; }
    private protected Seq<Fault> Faults => _faults.ToSeq();

    /// <summary>Every wanted key of a file and no other, and what is wrong with each.</summary>
    private protected void Each<T>(BigWords words, string file, IEnumerable<string> wanted, Func<string, T, IEnumerable<string>> faults) where T : class
    {
        _files.Add(file);
        IReadOnlyDictionary<string, T> all = words.All<T>(file);
        HashSet<string> keys = [.. wanted];
        foreach (string key in keys.Where(key => !all.ContainsKey(key))) Add(words, file, key, "These words are missing.");
        foreach ((string key, T value) in all)
            foreach (string fault in keys.Contains(key) ? faults(key, value).Distinct() : ["Nothing asks for these words."]) Add(words, file, key, fault);
    }

    /// <summary>When all that is wanted was looked at: the files of these kinds that nobody wanted.</summary>
    private protected void NobodysFiles(Seq<string> kinds, Seq<string> kindsAbout)
    {
        foreach ((BigWords words, string kind) in kinds.Select(kind => (Words, kind)).Concat(kindsAbout.Select(kind => (About, kind))))
            foreach (string file in words.FilesOf(kind).Where(file => !_files.Contains(file))) Add(words, file, "", "Nobody has these words.");
    }

    private protected bool CanBeSaid(string expression) => Reading.Defs<Noise>().Any(noise => noise.Expresses && noise.Key.Name == expression);

    /// <param name="slot">The one that may stand in it, if any.</param>
    private protected static IEnumerable<string> OfText(string text, string slot = "")
    {
        if (string.IsNullOrWhiteSpace(text)) yield return "a text is empty.";
        if (text.AsSpan().ContainsAny("’‘“”")) yield return "apostrophes and quotation marks are straight here: ' and \".";
        string plain = slot.Length == 0 ? text : text.Replace(slot, "", StringComparison.Ordinal);
        if (plain.AsSpan().ContainsAny('{', '}')) yield return slot.Length == 0 ? "nothing can be put into such a text." : $"only {slot} can stand in such a text.";
    }

    private void Add(BigWords words, string file, string key, string what) => _faults.Add(new($"{ContentFolder.Big}/{(words == About ? BigWords.About : _language)}/{file}.json", 0, key, what));
}
