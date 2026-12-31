using System.Text.Json;

namespace Misfits.Content;

/// <summary>
/// The words of the big kinds: what people say, their stories. They lie in many files, big/&lt;language&gt;/&lt;module&gt;/&lt;kind&gt;/&lt;file&gt;.json,
/// and are never held open: whoever wants one gets it from the disk, so it is asked for beside the game and not in the middle of a picture.
/// </summary>
public sealed class BigWords(string contentFolder, string language)
{
    /// <summary>Stands in the place of a language: what only the AI reads.</summary>
    public const string About = "about";

    private static readonly JsonSerializerOptions Form = new(JsonSerializerDefaults.Web);
    private readonly string _folder = Path.Combine(contentFolder, ContentFolder.Big, language);

    /// <param name="file">"units/lines/bard"</param>
    /// <param name="key">The first word of a line of the file: "week/healed".</param>
    /// <returns>Nothing when the file or the key isn't there; the check finds that before a player does.</returns>
    public T? Find<T>(string file, string key) where T : class
    {
        string path = PathOf(file);
        if (!File.Exists(path)) return null;
        Utf8JsonReader reader = new(File.ReadAllBytes(path));
        reader.Read();
        while (reader.Read() && reader.TokenType == JsonTokenType.PropertyName)
        {
            bool isIt = reader.ValueTextEquals(key);
            reader.Read();
            if (isIt) return JsonSerializer.Deserialize<T>(ref reader, Form);
            reader.Skip();
        }
        return null;
    }

    /// <summary>A whole file, for the check.</summary>
    public IReadOnlyDictionary<string, T> All<T>(string file) where T : class =>
        File.Exists(PathOf(file)) ? JsonSerializer.Deserialize<Dictionary<string, T>>(File.ReadAllBytes(PathOf(file)), Form)! : [];

    /// <summary>The files of a kind: "units/lines" has "units/lines/bard".</summary>
    public IEnumerable<string> FilesOf(string kind) => Directory.Exists(Path.Combine(_folder, kind))
        ? ContentFolder.PathsIn(Path.Combine(_folder, kind)).Select(path => $"{kind}/{path[..path.LastIndexOf('.')]}")
        : [];

    private string PathOf(string file) => Path.Combine(_folder, file + ".json");
}
