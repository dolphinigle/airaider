using System.Text.Json;

namespace Misfits.Core;

/// <summary>One row as it stands in its file, before anybody asks what it says.</summary>
internal sealed record RawRow(string File, int Line, ReadOnlyMemory<byte> Text)
{
    /// <summary>The rows of a .json file (an array) or a .jsonl file (a row a line).</summary>
    public static IEnumerable<RawRow> In(string file, ReadOnlyMemory<byte> text, List<Fault> faults) =>
        file.EndsWith(".jsonl", StringComparison.Ordinal) ? Lines(file, text) : Array(file, text, faults);

    private static List<RawRow> Lines(string file, ReadOnlyMemory<byte> text)
    {
        List<RawRow> rows = [];
        for (int line = 1; text.Length > 0; line++)
        {
            int end = text.Span.IndexOf((byte)'\n');
            ReadOnlyMemory<byte> row = end < 0 ? text : text[..end];
            if (!row.Span.Trim(" \t\r"u8).IsEmpty) rows.Add(new(file, line, row));
            text = end < 0 ? default : text[(end + 1)..];
        }
        return rows;
    }

    private static List<RawRow> Array(string file, ReadOnlyMemory<byte> text, List<Fault> faults)
    {
        List<RawRow> rows = [];
        int line = 1, counted = 0;
        try
        {
            Utf8JsonReader reader = new(text.Span);
            if (!reader.Read() || reader.TokenType != JsonTokenType.StartArray) throw new JsonException("A file of rows is a list: [ {…}, {…} ].");
            while (reader.Read() && reader.TokenType != JsonTokenType.EndArray)
            {
                int start = (int)reader.TokenStartIndex;
                reader.Skip();
                line += text.Span[counted..start].Count((byte)'\n');
                counted = start;
                rows.Add(new(file, line, text[start..(int)reader.BytesConsumed]));
            }
            if (reader.Read()) throw new JsonException("Something stands behind the list.");
        }
        catch (JsonException fault)
        {
            faults.Add(new(file, (int)(fault.LineNumber + 1 ?? line), "", Said(fault)));
        }
        return rows;
    }

    /// <summary>What a JSON error says, without the numbers it hangs on: those are our file and line.</summary>
    public static string Said(JsonException fault)
    {
        int numbers = fault.Message.IndexOf(" LineNumber:", StringComparison.Ordinal);
        string says = numbers < 0 ? fault.Message : fault.Message[..numbers].TrimEnd(' ', '|');
        return says.Contains("Path:", StringComparison.Ordinal) || fault.Path is null or "$" ? says : $"{says} Path: {fault.Path}";
    }
}
