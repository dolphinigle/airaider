using System.Reflection;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Misfits.Core;

/// <summary>
/// {"Told": {"fact": "CheckDone", "unit": "A", "tried.isPassed": true, "foes": {"atLeast": 3}}}. The other names are the fact's own fields, or what lies in
/// them: one that it doesn't have, or a value it could never have, is an error. {"isThere": false} asks for none, {"isA": "AsksLoan", "skill": "lore"} for its kind
/// and that kind's own fields, and {"some": {"star": {"atLeast": 5}}} whether one of a list is so.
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
        WriteRules(writer, value.Fields, options);
        writer.WriteEndObject();
    }

    private static void WriteRules(Utf8JsonWriter writer, Seq<FieldRule> rules, JsonSerializerOptions options)
    {
        foreach (FieldRule rule in rules)
        {
            writer.WritePropertyName(string.Join('.', rule.Field.Split('.').Select(NameOf)));
            if (rule.Is is not (Comparison.Same or Comparison.StandsAt))
            {
                writer.WriteStartObject();
                writer.WritePropertyName(NameOf(rule.Is.ToString()));
                if (rule.Value is OfKind { Kind: var kind, Fields: var fields })
                {
                    writer.WriteStringValue(kind.Name);
                    WriteRules(writer, fields, options);
                }
                else WriteAsked(writer, rule.Value, options);
                writer.WriteEndObject();
            }
            else JsonSerializer.Serialize(writer, rule.Value, options);
        }
    }

    private static void WriteAsked(Utf8JsonWriter writer, object asked, JsonSerializerOptions options)
    {
        if (asked is Seq<FieldRule> ofOne)
        {
            writer.WriteStartObject();
            WriteRules(writer, ofOne, options);
            writer.WriteEndObject();
        }
        else JsonSerializer.Serialize(writer, asked, options);
    }

    /// <param name="fact">Or what lies in a list of it.</param>
    private FieldRule RuleOf(Type fact, JsonProperty written, JsonSerializerOptions options)
    {
        List<string> path = [];
        Type type = fact;
        foreach (string name in written.Name.Split('.'))
        {
            PropertyInfo field = type.GetProperties().FirstOrDefault(property => NameOf(property.Name) == name) ?? throw new JsonException($"{fact.Name} has no field '{written.Name}'.");
            path.Add(field.Name);
            type = Nullable.GetUnderlyingType(field.PropertyType) ?? field.PropertyType;
        }
        string whole = string.Join('.', path);
        if (written.Value.ValueKind == JsonValueKind.String && all.RoleNamed(type, written.Value.GetString()!) is { } role) return new(whole, Comparison.StandsAt, role);
        if (written.Value.ValueKind == JsonValueKind.Object && written.Value.TryGetProperty(NameOf(nameof(Comparison.IsA)), out JsonElement named)) return new(whole, Comparison.IsA, KindOf(type, named.GetString()!, written.Value, options));
        if (written.Value.ValueKind == JsonValueKind.Object && written.Value.EnumerateObject().ToArray() is [var only])
        {
            if (only.Name == NameOf(nameof(Comparison.AtLeast))) return new(whole, Comparison.AtLeast, only.Value.Deserialize(type, options)!);
            if (only.Name == NameOf(nameof(Comparison.AtMost))) return new(whole, Comparison.AtMost, only.Value.Deserialize(type, options)!);
            if (only.Name == NameOf(nameof(Comparison.IsThere))) return new(whole, Comparison.IsThere, only.Value.GetBoolean());
            if (only.Name == NameOf(nameof(Comparison.Some))) return new(whole, Comparison.Some, only.Value.EnumerateObject().Select(one => OfOne(RuleOf(OneOf(type), one, options))).ToSeq());
        }
        return new(whole, Comparison.Same, written.Value.Deserialize(type, options)!);
    }

    private static FieldRule OfOne(FieldRule rule) => rule.Is != Comparison.StandsAt ? rule : throw new JsonException("Nobody can be found in there: a role stands only for a field of the fact itself.");

    private static Type OneOf(Type list) => list.GetInterfaces().FirstOrDefault(one => one.IsGenericType && one.GetGenericTypeDefinition() == typeof(IEnumerable<>))?.GetGenericArguments()[0]
        ?? throw new JsonException($"{list.Name} is no list, so there is no one of them.");

    private OfKind KindOf(Type type, string name, JsonElement written, JsonSerializerOptions options) => all.KindNamed(name) is { } kind && kind.IsAssignableTo(type)
        ? new(kind, written.EnumerateObject().Where(field => field.Name != NameOf(nameof(Comparison.IsA))).Select(field => OfOne(RuleOf(kind, field, options))).ToSeq())
        : throw new JsonException($"There is no {type.Name} called '{name}'.");

    private static string NameOf(string field) => JsonNamingPolicy.CamelCase.ConvertName(field);
}
