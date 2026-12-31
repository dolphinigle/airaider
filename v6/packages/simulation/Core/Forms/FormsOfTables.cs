using System.Collections.Immutable;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Misfits.Core;

/// <summary>A table by anything but a text or a key, such as ids or pairs of them: [[1, {…}], [2, {…}]]. By a text it is an ordinary {"a": …}.</summary>
internal sealed class FormsOfTables : JsonConverterFactory
{
    public override bool CanConvert(Type type)
    {
        if (!type.IsGenericType || type.GetGenericTypeDefinition() != typeof(ImmutableSortedDictionary<,>)) return false;
        Type by = type.GetGenericArguments()[0];
        return by != typeof(string) && !(by.IsGenericType && by.GetGenericTypeDefinition() == typeof(Key<>));
    }

    public override JsonConverter CreateConverter(Type type, JsonSerializerOptions options) =>
        (JsonConverter)Activator.CreateInstance(typeof(FormOfTable<,>).MakeGenericType(type.GetGenericArguments()))!;
}

internal sealed class FormOfTable<TId, TRow> : JsonConverter<ImmutableSortedDictionary<TId, TRow>> where TId : notnull
{
    public override ImmutableSortedDictionary<TId, TRow> Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options)
    {
        if (reader.TokenType != JsonTokenType.StartArray) throw new JsonException("A table is written as [[id, row], …].");
        ImmutableSortedDictionary<TId, TRow>.Builder rows = ImmutableSortedDictionary.CreateBuilder<TId, TRow>();
        while (reader.Read() && reader.TokenType == JsonTokenType.StartArray)
        {
            reader.Read();
            TId id = JsonSerializer.Deserialize<TId>(ref reader, options)!;
            reader.Read();
            if (!rows.TryAdd(id, JsonSerializer.Deserialize<TRow>(ref reader, options)!)) throw new JsonException($"{id} stands twice in a table.");
            if (!reader.Read() || reader.TokenType != JsonTokenType.EndArray) throw new JsonException("A row of a table is [id, row] and no more.");
        }
        return rows.ToImmutable();
    }

    public override void Write(Utf8JsonWriter writer, ImmutableSortedDictionary<TId, TRow> value, JsonSerializerOptions options)
    {
        writer.WriteStartArray();
        foreach ((TId id, TRow row) in value)
        {
            writer.WriteStartArray();
            JsonSerializer.Serialize(writer, id, options);
            JsonSerializer.Serialize(writer, row, options);
            writer.WriteEndArray();
        }
        writer.WriteEndArray();
    }
}
