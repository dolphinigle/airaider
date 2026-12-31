using System.Text.Json;
using Misfits.Core;

namespace Misfits.Content;

/// <summary>One text and where it stands.</summary>
internal readonly record struct Text(string Says, string File, int Line);

/// <summary>
/// All words of one language. A text's key is the way to it: "full" in text/en/work.json is work/full, and the name of the row "bread" in
/// text/en/stock/goods.json is stock/goods/bread/name.
/// </summary>
public sealed class Texts
{
    private const string ForAWoman = "/woman";
    private readonly Dictionary<string, Text> _all = [];

    private Texts(string language) => Language = language;

    public string Language { get; }
    internal IReadOnlyDictionary<string, Text> All => _all;

    /// <summary>A word for a woman that this language does without is the ordinary one.</summary>
    public string? Find(string key) => _all.TryGetValue(key, out Text text) || key.EndsWith(ForAWoman, StringComparison.Ordinal) && _all.TryGetValue($"{key[..^ForAWoman.Length]}/name", out text) ? text.Says : null;

    /// <exception cref="FaultyContent">A file can't be read, or a text stands twice.</exception>
    public static Texts Read(string contentFolder, string language)
    {
        string folder = Path.Combine(contentFolder, ContentFolder.Texts, language);
        Texts texts = new(language);
        List<Fault> faults = [];
        foreach (string path in ContentFolder.PathsIn(folder)) texts.Add($"{ContentFolder.Texts}/{language}/{path}", path[..path.LastIndexOf('.')], File.ReadAllBytes(Path.Combine(folder, path)), faults);
        return faults.Count == 0 ? texts : throw new FaultyContent(faults.ToSeq());
    }

    private void Add(string file, string start, ReadOnlySpan<byte> written, List<Fault> faults)
    {
        Stack<string> way = new([start]);
        try
        {
            Utf8JsonReader reader = new(written);
            while (reader.Read())
            {
                switch (reader.TokenType)
                {
                    case JsonTokenType.PropertyName:
                        way.Push($"{way.Peek()}/{reader.GetString()}");
                        break;
                    case JsonTokenType.String:
                        int line = 1 + written[..(int)reader.TokenStartIndex].Count((byte)'\n');
                        string key = way.Pop();
                        if (!_all.TryAdd(key, new(reader.GetString()!, file, line))) faults.Add(new(file, line, key, "This text stands twice."));
                        break;
                    case JsonTokenType.EndObject:
                        way.Pop();
                        break;
                    case JsonTokenType.StartObject:
                        break;
                    default:
                        throw new JsonException($"A text is written in quotes; this is a {reader.TokenType}.");
                }
            }
        }
        catch (JsonException fault) { faults.Add(new(file, (int)(fault.LineNumber ?? 0) + 1, "", fault.Message)); }
    }
}
