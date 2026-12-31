using System.Reflection;
using System.Text.RegularExpressions;
using Misfits.Core;

namespace Misfits.Content;

/// <summary>Whether every row and every line of the code has its words, and every text belongs to something.</summary>
public static partial class TextCheck
{
    /// <param name="code">The source of the game: file and text. A line is asked for there by its key.</param>
    public static Seq<Fault> Of(Rules rules, Texts texts, IEnumerable<(string File, string Text)> code)
    {
        List<Fault> faults = [];
        HashSet<string> wanted = [];
        foreach (ContentKind kind in rules.All.AllContent)
            foreach ((string key, object row, Source place) in kind.All)
            {
                WordsAttribute? words = kind.Def.GetCustomAttribute<WordsAttribute>();
                foreach (string field in words?.MayHave ?? []) wanted.Add($"{kind.Path}/{key}/{field}");
                foreach (string field in (row as IWorded)?.Words ?? words?.Fields ?? [])
                {
                    string text = $"{kind.Path}/{key}/{field}";
                    wanted.Add(text);
                    if (texts.Find(text) is null) faults.Add(new(place.File, place.Line, key, $"It has no '{field}' in {ContentFolder.Texts}/{texts.Language}/{kind.Path}.json."));
                }
            }

        foreach ((string file, string text) in code)
        {
            foreach (Match literal in Literal().Matches(text)) wanted.Add(literal.Groups["key"].Value);
            foreach (Match line in AskedFor().Matches(text))
                if (texts.Find(line.Groups["key"].Value) is null)
                    faults.Add(new(file, 1 + text.AsSpan(0, line.Index).Count('\n'), "", $"The text {line.Groups["key"].Value} is missing in {ContentFolder.Texts}/{texts.Language}."));
        }

        foreach ((string key, Text text) in texts.All.OrderBy(one => one.Value.File, StringComparer.Ordinal).ThenBy(one => one.Value.Line))
            faults.AddRange(InText(rules, text, wanted.Contains(key)).Select(what => new Fault(text.File, text.Line, key, what)));
        return faults.ToSeq();
    }

    private static IEnumerable<string> InText(Rules rules, Text text, bool isWanted)
    {
        if (!isWanted) yield return "Nothing asks for this text.";
        if (string.IsNullOrWhiteSpace(text.Says)) yield return "This text is empty.";
        if (text.Says.AsSpan().ContainsAny("’‘“”")) yield return "Apostrophes and quotation marks are straight here: ' and \".";
        string left = Teller.Hole().Replace(text.Says, "");
        if (left.AsSpan().ContainsAny('{', '}')) yield return "A hole in a text is written {name} or {kind:key}.";
        foreach (Match hole in Teller.Hole().Matches(text.Says))
            if (hole.Groups["key"] is { Length: > 0, Value: var key } && !rules.All.IsNamed(hole.Groups["name"].Value, key)) yield return $"There is no {hole.Groups["name"].Value} called '{key}'.";
    }

    [GeneratedRegex("\"(?<key>[a-z0-9/-]+)\"")]
    private static partial Regex Literal();

    [GeneratedRegex("""\b(Line\.Of|Because)\(\s*"(?<key>[^"]+)"\s*[,)]""")]
    private static partial Regex AskedFor();
}
