using System.Text.Json;
using System.Text.Json.Serialization;

namespace Misfits.Core;

/// <summary>Amounts, shares and whatever else is kept in whole parts: written as those.</summary>
internal sealed class FormsOfWholes : JsonConverterFactory
{
    public override bool CanConvert(Type type) => type.IsValueType && type.GetInterfaces().Any(one => one.IsGenericType && one.GetGenericTypeDefinition() == typeof(IWhole<>));

    public override JsonConverter CreateConverter(Type type, JsonSerializerOptions options) => (JsonConverter)Activator.CreateInstance(typeof(FormOfWhole<>).MakeGenericType(type))!;
}

internal sealed class FormOfWhole<T> : JsonConverter<T> where T : struct, IWhole<T>
{
    public override T Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options) => T.FromParts(reader.GetInt64());
    public override void Write(Utf8JsonWriter writer, T value, JsonSerializerOptions options) => writer.WriteNumberValue(value.Parts);
}

/// <summary>Stars as people write them: 3, or 3.5.</summary>
internal sealed class FormOfStar : JsonConverter<Star>
{
    public override Star Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options)
    {
        ReadOnlySpan<byte> written = reader.TokenType == JsonTokenType.Number ? reader.ValueSpan : [];
        bool isHalf = written.EndsWith(".5"u8);
        if ((isHalf ? written[..^2] : written) is not [>= (byte)'1' and <= (byte)'5'] whole) throw new JsonException("Stars are 1 to 5, in halves: 3.5.");
        Star star = new(2 * (whole[0] - '0') + (isHalf ? 1 : 0));
        return star <= Star.Highest ? star : throw new JsonException("There are five stars.");
    }

    public override void Write(Utf8JsonWriter writer, Star value, JsonSerializerOptions options) => writer.WriteRawValue(value.IsHalf ? $"{value.Whole}.5" : $"{value.Whole}");
}

internal sealed class FormOfId<T> : JsonConverter<Id<T>>
{
    public override Id<T> Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options) => new(reader.GetInt32());
    public override void Write(Utf8JsonWriter writer, Id<T> value, JsonSerializerOptions options) => writer.WriteNumberValue(value.Number);
}

internal sealed class FormOfKey<T> : JsonConverter<Key<T>>
{
    public override Key<T> Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options) => new(reader.GetString()!);
    public override void Write(Utf8JsonWriter writer, Key<T> value, JsonSerializerOptions options) => writer.WriteStringValue(value.Name);
    public override Key<T> ReadAsPropertyName(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options) => new(reader.GetString()!);
    public override void WriteAsPropertyName(Utf8JsonWriter writer, Key<T> value, JsonSerializerOptions options) => writer.WritePropertyName(value.Name);
}

internal sealed class FormOfRole<T>(Registry all) : JsonConverter<Role<T>> where T : notnull
{
    public override Role<T> Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options) =>
        all.RoleNamed(typeof(T), reader.GetString()!) is Role<T> role ? role : throw new JsonException($"Nobody stands at '{reader.GetString()}' there.");
    public override void Write(Utf8JsonWriter writer, Role<T> value, JsonSerializerOptions options) => writer.WriteStringValue(value.Name);
}

internal sealed class FormOfSeq<T> : JsonConverter<Seq<T>>
{
    public override Seq<T> Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options) => Seq.Of<T>(JsonSerializer.Deserialize<T[]>(ref reader, options));

    public override void Write(Utf8JsonWriter writer, Seq<T> value, JsonSerializerOptions options)
    {
        writer.WriteStartArray();
        foreach (T row in value) JsonSerializer.Serialize(writer, row, options);
        writer.WriteEndArray();
    }
}

internal sealed class FormOfHolding : JsonConverter<Holding>
{
    public override Holding Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options) => new(reader.GetString()!);
    public override void Write(Utf8JsonWriter writer, Holding value, JsonSerializerOptions options) => writer.WriteStringValue(value.Name);
}

/// <summary>Prices as {"gold": 1500, "wood": 421}.</summary>
internal sealed class FormOfPrices : JsonConverter<Seq<Price>>
{
    public override Seq<Price> Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options)
    {
        if (reader.TokenType != JsonTokenType.StartObject) throw new JsonException("Prices are written as {\"gold\": 1500}.");
        List<Price> prices = [];
        while (reader.Read() && reader.TokenType == JsonTokenType.PropertyName)
        {
            Holding what = new(reader.GetString()!);
            reader.Read();
            if (prices.Any(price => price.What == what)) throw new JsonException($"'{what}' has two prices.");
            prices.Add(new(what, new(reader.GetInt64())));
        }
        return prices.ToSeq();
    }

    public override void Write(Utf8JsonWriter writer, Seq<Price> value, JsonSerializerOptions options)
    {
        writer.WriteStartObject();
        foreach (Price price in value) writer.WriteNumber(price.What.Name, price.HowMuch.Hundredths);
        writer.WriteEndObject();
    }
}
