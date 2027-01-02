using System.Buffers;
using System.Reflection;
using System.Text;
using System.Text.Json;

namespace Misfits.Core;

/// <summary>Where a row stands: for whoever has to mend it.</summary>
internal readonly record struct Source(string File, int Line);

/// <summary>All rows of one kind of content, and the file they come from.</summary>
internal abstract class ContentKind(string path)
{
    /// <summary>Without the ending: "fort/buildings".</summary>
    public string Path => path;
    public abstract Type Def { get; }
    public abstract IEnumerable<(string Key, object Row, Source Source)> All { get; }
    /// <summary>Also a row that is there but faulty: one mistake is reported once, not again by all who point at it.</summary>
    public abstract bool Has(string key);
    public abstract void Load(ContentFiles files, Balance balance, JsonSerializerOptions form, List<Fault> faults);
}

internal sealed class ContentKind<TDef>(string path, bool isSingle = false) : ContentKind(path) where TDef : class, IRow<TDef>
{
    private const string KeyField = "key", WorthField = "worth", Name = "name";
    private static readonly PropertyInfo[] FromBalance = [.. typeof(TDef).GetProperties().Where(field => field.IsDefined(typeof(FromBalanceAttribute)))];
    private readonly Dictionary<Key<TDef>, TDef> _byKey = [];
    private readonly SortedDictionary<Key<TDef>, Source> _sources = [];
    private readonly HashSet<string> _named = [];
    private Dictionary<Key<TDef>, Line>? _names;

    public Seq<TDef> Rows { get; private set; } = [];
    public override Type Def => typeof(TDef);
    public override IEnumerable<(string Key, object Row, Source Source)> All => _sources.Select(one => (one.Key.Name, (object)_byKey[one.Key], one.Value));
    public override bool Has(string key) => _named.Contains(key);
    public TDef Only => isSingle ? Rows[0] : throw new InvalidOperationException($"{Path} has many rows: it was added by Content, not by Numbers.");
    public TDef? Find(Key<TDef> key) => _byKey.GetValueOrDefault(key);

    /// <summary>The text its name stands in. Asked for all the time, so each is made once; two threads that both make them make the same.</summary>
    public Line NameOf(Key<TDef> key) => (_names ??= Rows.ToDictionary(row => row.Key, row => WordOf(row.Key, Name))).GetValueOrDefault(key) ?? WordOf(key, Name);
    public Line WordOf(Key<TDef> key, string word) => Line.Of($"{Path}/{key}/{word}");
    public TDef Row(Key<TDef> key) => Find(key) ?? throw new InvalidOperationException($"There is no {Path}/{key}.");

    public override void Load(ContentFiles files, Balance balance, JsonSerializerOptions form, List<Fault> faults)
    {
        foreach (var layer in new[] { files.Base, files.Scenario })
        {
            HashSet<Key<TDef>> here = [];
            foreach (string file in new[] { $"{Path}.json", $"{Path}.jsonl" })
                if (layer.TryGetValue(file, out ReadOnlyMemory<byte> text))
                    foreach (RawRow raw in RawRow.In(file, text, faults)) Add(raw, here, layer == files.Scenario, balance, form, faults);
        }
        if (!files.Base.ContainsKey($"{Path}.json") && !files.Base.ContainsKey($"{Path}.jsonl")) faults.Add(new($"{Path}.json", 0, "", "This file is missing."));
        Rows = _sources.Keys.Select(key => _byKey[key]).ToSeq();
        if (isSingle && _named.Count > 1) faults.Add(new($"{Path}.json", 0, "", "The numbers of a system are one row."));
        if (isSingle && _named.Count == 0) faults.Add(new($"{Path}.json", 0, "", "The one row of numbers is missing."));
    }

    private void Add(RawRow raw, HashSet<Key<TDef>> here, bool isScenario, Balance balance, JsonSerializerOptions form, List<Fault> faults)
    {
        string key = "";
        try
        {
            using JsonDocument read = JsonDocument.Parse(raw.Text);
            if (read.RootElement.ValueKind != JsonValueKind.Object) throw new JsonException("A row is written in braces.");
            key = read.RootElement.TryGetProperty(KeyField, out JsonElement named) && named.ValueKind == JsonValueKind.String ? named.GetString()! : throw new JsonException("A row needs a \"key\".");
            _named.Add(key);
            if (!KeyName.IsRight(key)) throw new JsonException("A key is small letters, digits and single dashes, in parts with a stroke between them.");
            foreach (PropertyInfo field in FromBalance)
                if (read.RootElement.TryGetProperty(NameOf(field), out _)) throw new JsonException($"'{NameOf(field)}' is a number of balance: it belongs in {ContentFiles.Balance}.");
            if (!here.Add(new(key))) throw new JsonException("This key stands twice.");

            // A scenario's new row states no number of balance: it says whose it has.
            string worth = isScenario && read.RootElement.TryGetProperty(WorthField, out JsonElement as_) ? as_.GetString()! : key;
            ReadOnlyMemory<byte> text = worth == key ? raw.Text : Without(read.RootElement, WorthField);
            TDef row = JsonSerializer.Deserialize<TDef>(WithBalance(text, balance.Take($"{Path}/{worth}", FromBalance.Select(NameOf))).Span, form)!;
            _byKey[row.Key] = row;
            _sources[row.Key] = new(raw.File, raw.Line);
        }
        catch (JsonException fault)
        {
            faults.Add(new(raw.File, raw.Line + Math.Min((int)(fault.LineNumber ?? 0), raw.Text.Span.Count((byte)'\n')), key, RawRow.Said(fault)));
        }
    }

    // The numbers are put in behind the last field, so that every line before keeps its number.
    private static ReadOnlyMemory<byte> WithBalance(ReadOnlyMemory<byte> row, string numbers) =>
        numbers.Length == 0 ? row : (byte[])[.. row.Span[..row.Span.LastIndexOf((byte)'}')], .. Encoding.UTF8.GetBytes($",{numbers}}}")];

    private static ReadOnlyMemory<byte> Without(JsonElement row, string left)
    {
        ArrayBufferWriter<byte> text = new();
        using Utf8JsonWriter writer = new(text);
        writer.WriteStartObject();
        foreach (JsonProperty field in row.EnumerateObject())
            if (field.Name != left) field.WriteTo(writer);
        writer.WriteEndObject();
        writer.Flush();
        return text.WrittenMemory;
    }

    private static string NameOf(PropertyInfo field) => JsonNamingPolicy.CamelCase.ConvertName(field.Name);
}

/// <summary>How a key is spelled. It never changes again, also when the name does: saves and picture files hold it.</summary>
internal static class KeyName
{
    public static bool IsRight(string key) => key.Length > 0 && key.Split('/').All(part => part.Split('-').All(word => word.Length > 0 && word.All(letter => char.IsAsciiLetterLower(letter) || char.IsAsciiDigit(letter))));
}
