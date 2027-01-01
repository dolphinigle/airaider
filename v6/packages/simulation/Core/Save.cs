using System.Buffers;
using System.Collections.Immutable;
using System.Text.Json;

namespace Misfits.Core;

/// <summary>A save that this build can't open, with the reason.</summary>
public class UnreadableSave(string why, Exception? cause = null) : Exception(why, cause);

/// <summary>It is whole, but it belongs to another build or to other content. An older save of it is no cure: it would open without a word, and weeks would be gone.</summary>
public sealed class SaveOfAnotherBuild(string why) : UnreadableSave(why);

/// <summary>
/// A state as a file: every part by its name, with the number of its form. The state is plain data, so no module writes code for this.
/// A change of a part's form raises its number; from the first public build on it also brings the step from the form before.
/// </summary>
internal static class Save
{
    private const string Seed = "seed", Parts = "parts", FormNumber = "form", Rows = "rows";

    public static byte[] Write(GameState state, ImmutableArray<Part> parts, JsonSerializerOptions form)
    {
        ArrayBufferWriter<byte> file = new();
        using (Utf8JsonWriter writer = new(file, new() { Encoder = form.Encoder }))
        {
            writer.WriteStartObject();
            writer.WriteNumber(Seed, state.Seed);
            writer.WriteStartObject(Parts);
            foreach (Part part in parts)
            {
                writer.WriteStartObject(part.Name);
                writer.WriteNumber(FormNumber, part.Form);
                writer.WritePropertyName(Rows);
                JsonSerializer.Serialize(writer, state.Get(part), part.Start.GetType(), form);
                writer.WriteEndObject();
            }
            writer.WriteEndObject();
            writer.WriteEndObject();
        }
        return file.WrittenSpan.ToArray();
    }

    public static GameState Read(ReadOnlyMemory<byte> file, ImmutableArray<Part> parts, JsonSerializerOptions form)
    {
        try
        {
            using JsonDocument saved = JsonDocument.Parse(file);
            GameState state = GameState.Start(saved.RootElement.GetProperty(Seed).GetUInt64(), parts);
            SortedDictionary<string, JsonElement> written = new(StringComparer.Ordinal);
            foreach (JsonProperty part in saved.RootElement.GetProperty(Parts).EnumerateObject()) written.Add(part.Name, part.Value);
            foreach (Part part in parts)
            {
                if (!written.Remove(part.Name, out JsonElement one)) throw new SaveOfAnotherBuild($"The save has no '{part.Name}'.");
                int number = one.GetProperty(FormNumber).GetInt32();
                if (number != part.Form) throw new SaveOfAnotherBuild($"'{part.Name}' is saved in form {number}; this build knows form {part.Form}.");
                state = state.With(part, one.GetProperty(Rows).Deserialize(part.Start.GetType(), form) ?? throw new UnreadableSave($"'{part.Name}' is empty."));
            }
            if (written.Count > 0) throw new SaveOfAnotherBuild($"This build doesn't know '{written.Keys.First()}'.");
            return state;
        }
        catch (Exception fault) when (fault is JsonException or KeyNotFoundException or InvalidOperationException or FormatException or ArgumentException)
        {
            throw new UnreadableSave("The save is damaged.", fault);
        }
    }
}
