using System.Collections.Immutable;
using System.Text.Json;
using System.Text.Json.Serialization;
namespace Misfits.Core;

/// <summary>A save is every part by its name, each with the number of its form. The state is plain data, so no module writes code for this.</summary>
internal sealed class Save(Dictionary<string, Type> kinds)
{
    private readonly JsonSerializerOptions _options = new() { Converters = { new Rows(), new Kinds(kinds) } };

    public byte[] Write(GameState s) => JsonSerializer.SerializeToUtf8Bytes(new
    {
        s.Seed,
        Parts = s.Parts.OrderBy(p => p.Key.Name, StringComparer.Ordinal).ToDictionary(p => p.Key.Name, p => new { p.Key.Form, State = JsonSerializer.SerializeToElement(p.Value, p.Value.GetType(), _options) }),
    });
    public GameState Read(GameState empty, byte[] file)
    {
        using JsonDocument d = JsonDocument.Parse(file);
        GameState s = new(d.RootElement.GetProperty("Seed").GetUInt64(), empty.Parts);
        foreach (Part p in empty.Parts.Keys)
            if (d.RootElement.GetProperty("Parts").TryGetProperty(p.Name, out JsonElement e))
                s = s.With(p, e.GetProperty("State").Deserialize(p.Start.GetType(), _options)!); // an older form is brought up here, step by step
        return s;
    }

    /// <summary>Tables as [id, row, id, row], lists as they are.</summary>
    private sealed class Rows : JsonConverterFactory
    {
        public override bool CanConvert(Type t) => t.IsGenericType && (t.GetGenericTypeDefinition() == typeof(ImmutableSortedDictionary<,>) || t.GetGenericTypeDefinition() == typeof(Seq<>));
        public override JsonConverter CreateConverter(Type t, JsonSerializerOptions o) =>
            (JsonConverter)Activator.CreateInstance((t.GetGenericTypeDefinition() == typeof(Seq<>) ? typeof(OfSeq<>) : typeof(OfTable<,>)).MakeGenericType(t.GetGenericArguments()))!;
    }
    private sealed class OfSeq<T> : JsonConverter<Seq<T>>
    {
        public override void Write(Utf8JsonWriter w, Seq<T> v, JsonSerializerOptions o) => JsonSerializer.Serialize(w, v.ToArray(), o);
        public override Seq<T> Read(ref Utf8JsonReader r, Type t, JsonSerializerOptions o) => new(JsonSerializer.Deserialize<T[]>(ref r, o)!);
    }
    private sealed class OfTable<TId, TRow> : JsonConverter<ImmutableSortedDictionary<TId, TRow>> where TId : notnull
    {
        public override void Write(Utf8JsonWriter w, ImmutableSortedDictionary<TId, TRow> v, JsonSerializerOptions o)
        {
            w.WriteStartArray();
            foreach (var (id, row) in v) { JsonSerializer.Serialize(w, id, o); JsonSerializer.Serialize(w, row, o); }
            w.WriteEndArray();
        }
        public override ImmutableSortedDictionary<TId, TRow> Read(ref Utf8JsonReader r, Type t, JsonSerializerOptions o)
        {
            var b = ImmutableSortedDictionary.CreateBuilder<TId, TRow>();
            while (r.Read() && r.TokenType != JsonTokenType.EndArray) { TId id = JsonSerializer.Deserialize<TId>(ref r, o)!; r.Read(); b[id] = JsonSerializer.Deserialize<TRow>(ref r, o)!; }
            return b.ToImmutable();
        }
    }
    /// <summary>One of several kinds (a fact, a whom): its name first, then the row. A kind without a name can't be saved, and says so.</summary>
    private sealed class Kinds(Dictionary<string, Type> names) : JsonConverterFactory
    {
        public override bool CanConvert(Type t) => t.IsAbstract && t.IsClass;
        public override JsonConverter CreateConverter(Type t, JsonSerializerOptions o) => (JsonConverter)Activator.CreateInstance(typeof(OfKind<>).MakeGenericType(t), names)!;
    }
    private sealed class OfKind<T>(Dictionary<string, Type> names) : JsonConverter<T> where T : class
    {
        public override void Write(Utf8JsonWriter w, T v, JsonSerializerOptions o)
        {
            string name = names.FirstOrDefault(n => n.Value == v.GetType()).Key ?? throw new NotSupportedException($"{v.GetType().Name} has no name for saves.");
            w.WriteStartArray(); w.WriteStringValue(name); JsonSerializer.Serialize(w, v, v.GetType(), o); w.WriteEndArray();
        }
        public override T Read(ref Utf8JsonReader r, Type t, JsonSerializerOptions o)
        {
            r.Read(); Type kind = names[r.GetString()!]; r.Read();
            T v = (T)JsonSerializer.Deserialize(ref r, kind, o)!; r.Read();
            return v;
        }
    }
}
