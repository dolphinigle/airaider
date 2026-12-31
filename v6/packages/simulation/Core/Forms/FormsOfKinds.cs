using System.Text.Json;
using System.Text.Json.Serialization;

namespace Misfits.Core;

/// <summary>One of several kinds (a fact, an effect, a whom), as {"GiveItem": {"item": "bomb"}}.</summary>
internal sealed class FormsOfKinds(Registry all) : JsonConverterFactory
{
    private static readonly Type[] Roots = [typeof(Command), typeof(Fact), typeof(Whom), typeof(Effect), typeof(Condition), typeof(Said)];

    public override bool CanConvert(Type type) => Roots.Contains(type);
    public override JsonConverter CreateConverter(Type type, JsonSerializerOptions options) =>
        (JsonConverter)Activator.CreateInstance(typeof(FormOfKind<>).MakeGenericType(type), all)!;
}

internal sealed class FormOfKind<TRoot>(Registry all) : JsonConverter<TRoot> where TRoot : class
{
    public override TRoot Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options)
    {
        if (reader.TokenType != JsonTokenType.StartObject || !reader.Read() || reader.TokenType != JsonTokenType.PropertyName)
            throw new JsonException($"A {typeof(TRoot).Name} is written as {{\"Name\": {{…}}}}.");
        string name = reader.GetString()!;
        if (all.KindNamed(name) is not { } kind || !kind.IsAssignableTo(typeof(TRoot))) throw new JsonException($"There is no {typeof(TRoot).Name} called '{name}'.");
        reader.Read();
        TRoot value = (TRoot)JsonSerializer.Deserialize(ref reader, kind, options)!;
        if (!reader.Read() || reader.TokenType != JsonTokenType.EndObject) throw new JsonException($"Two kinds in one {typeof(TRoot).Name}: write each in braces of its own.");
        return value;
    }

    public override void Write(Utf8JsonWriter writer, TRoot value, JsonSerializerOptions options)
    {
        Type kind = value.GetType();
        if (!all.Knows(kind)) throw new NotSupportedException($"No module has added {kind.Name}, so it can't be written.");
        writer.WriteStartObject();
        writer.WritePropertyName(kind.Name);
        JsonSerializer.Serialize(writer, value, kind, options);
        writer.WriteEndObject();
    }
}
