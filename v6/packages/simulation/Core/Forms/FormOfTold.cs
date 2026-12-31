using System.Reflection;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Misfits.Core;

/// <summary>
/// {"Told": {"fact": "CheckDone", "unit": "A", "passed": true, "foes": {"atLeast": 3}}}. The other names are the fact's own fields: one that it
/// doesn't have, or a value it could never have, is an error.
/// </summary>
internal sealed class FormOfTold(Registry all) : JsonConverter<Told>
{
    private const string FactName = "fact";

    public override Told Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options)
    {
        using JsonDocument written = JsonDocument.ParseValue(ref reader);
        if (!written.RootElement.TryGetProperty(FactName, out JsonElement named)) throw new JsonException($"Told needs a \"{FactName}\".");
        string name = named.GetString()!;
        if (all.KindNamed(name) is not { } fact || !fact.IsAssignableTo(typeof(Fact))) throw new JsonException($"There is no fact called '{name}'.");
        return new(name, written.RootElement.EnumerateObject().Where(field => field.Name != FactName).Select(field => RuleOf(fact, field, options)).ToSeq());
    }

    public override void Write(Utf8JsonWriter writer, Told value, JsonSerializerOptions options)
    {
        writer.WriteStartObject();
        writer.WriteString(FactName, value.Fact);
        foreach (FieldRule rule in value.Fields)
        {
            writer.WritePropertyName(NameOf(rule.Field));
            if (rule.Is is Comparison.AtLeast or Comparison.AtMost)
            {
                writer.WriteStartObject();
                writer.WritePropertyName(NameOf(rule.Is.ToString()));
                JsonSerializer.Serialize(writer, rule.Value, options);
                writer.WriteEndObject();
            }
            else JsonSerializer.Serialize(writer, rule.Value, options);
        }
        writer.WriteEndObject();
    }

    private FieldRule RuleOf(Type fact, JsonProperty written, JsonSerializerOptions options)
    {
        PropertyInfo field = fact.GetProperties().FirstOrDefault(property => NameOf(property.Name) == written.Name)
            ?? throw new JsonException($"The fact {fact.Name} has no field '{written.Name}'.");
        Type type = Nullable.GetUnderlyingType(field.PropertyType) ?? field.PropertyType;
        if (written.Value.ValueKind == JsonValueKind.String && all.RoleNamed(type, written.Value.GetString()!) is { } role) return new(field.Name, Comparison.StandsAt, role);
        if (written.Value.ValueKind == JsonValueKind.Object && written.Value.EnumerateObject().ToArray() is [var only])
        {
            if (only.Name == NameOf(nameof(Comparison.AtLeast))) return new(field.Name, Comparison.AtLeast, only.Value.Deserialize(type, options)!);
            if (only.Name == NameOf(nameof(Comparison.AtMost))) return new(field.Name, Comparison.AtMost, only.Value.Deserialize(type, options)!);
        }
        return new(field.Name, Comparison.Same, written.Value.Deserialize(type, options)!);
    }

    private static string NameOf(string field) => JsonNamingPolicy.CamelCase.ConvertName(field);
}
