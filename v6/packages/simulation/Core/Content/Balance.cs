using System.Text;
using System.Text.Json;

namespace Misfits.Core;

/// <summary>The numbers the balance tool makes: {"fort/buildings/kitchen": {"cost": …}}. Each must be wanted by a row, and each wanted one be there.</summary>
internal sealed class Balance
{
    private readonly SortedDictionary<string, (SortedDictionary<string, string> Fields, int Line)> _numbers = new(StringComparer.Ordinal);
    private readonly HashSet<string> _taken = [];

    public Balance(ContentFiles files, List<Fault> faults)
    {
        if (!files.Base.TryGetValue(ContentFiles.Balance, out ReadOnlyMemory<byte> text)) return;
        try
        {
            Utf8JsonReader reader = new(text.Span);
            if (!reader.Read() || reader.TokenType != JsonTokenType.StartObject) throw new JsonException("The numbers are written as {\"fort/buildings/kitchen\": {…}}.");
            while (reader.Read() && reader.TokenType == JsonTokenType.PropertyName)
            {
                string row = reader.GetString()!;
                int line = 1 + text.Span[..(int)reader.TokenStartIndex].Count((byte)'\n');
                reader.Read();
                int start = (int)reader.TokenStartIndex;
                reader.Skip();
                using JsonDocument fields = JsonDocument.Parse(text[start..(int)reader.BytesConsumed]);
                SortedDictionary<string, string> numbers = new(StringComparer.Ordinal);
                foreach (JsonProperty field in fields.RootElement.EnumerateObject()) numbers.Add(field.Name, field.Value.GetRawText());
                if (!_numbers.TryAdd(row, (numbers, line)))
                    faults.Add(new(ContentFiles.Balance, line, row, "This key stands twice."));
            }
        }
        catch (Exception fault) when (fault is JsonException or InvalidOperationException or ArgumentException)
        {
            faults.Add(new(ContentFiles.Balance, (int)((fault as JsonException)?.LineNumber ?? 0) + 1, "", fault is JsonException json ? RawRow.Said(json) : fault.Message));
        }
    }

    /// <summary>The fields of one row, ready to be put into it.</summary>
    public string Take(string row, IEnumerable<string> wanted)
    {
        StringBuilder all = new();
        SortedDictionary<string, string> fields = _numbers.TryGetValue(row, out var found) ? found.Fields : [];
        foreach (string field in wanted)
        {
            if (!fields.TryGetValue(field, out string? number)) throw new JsonException($"{ContentFiles.Balance} has no '{field}' for {row}.");
            all.Append(all.Length == 0 ? "" : ",").Append($"\"{field}\":").Append(number);
            _taken.Add($"{row} {field}");
        }
        return all.ToString();
    }

    /// <summary>What stands under a row of these kinds and is asked for by none.</summary>
    public IEnumerable<Fault> NotWanted(IEnumerable<ContentKind> kinds) =>
        from one in _numbers
        where kinds.Any(kind => IsOf(kind, one.Key))
        from field in one.Value.Fields.Keys
        where !_taken.Contains($"{one.Key} {field}")
        select new Fault(ContentFiles.Balance, one.Value.Line, one.Key, $"No row wants '{field}'.");

    /// <summary>What belongs to nothing the game has.</summary>
    public IEnumerable<Fault> OfNoKind(IEnumerable<ContentKind> kinds) => _numbers
        .Where(one => !kinds.Any(kind => IsOf(kind, one.Key)))
        .Select(one => new Fault(ContentFiles.Balance, one.Value.Line, one.Key, "There is no such kind of content."));

    private static bool IsOf(ContentKind kind, string row) => row.StartsWith(kind.Path + "/", StringComparison.Ordinal);
}
