using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Misfits.Core;

/// <summary>
/// How everything of the game is written as JSON, in content and in saves alike: numbers in their whole parts, a kind of fact or effect by its
/// name, and nothing that isn't known or is missing without an error.
/// </summary>
internal static class Form
{
    public static JsonSerializerOptions For(Registry all) => new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        AllowDuplicateProperties = false,
        UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow,
        RespectRequiredConstructorParameters = true,
        RespectNullableAnnotations = true,
        IgnoreReadOnlyProperties = true, // what a row works out itself isn't written
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping, // ä stays ä: these are files, no web pages
        Converters =
        {
            new JsonStringEnumConverter(JsonNamingPolicy.KebabCaseLower, allowIntegerValues: false),
            new FormOfAmount(), new FormOfShare(), new FormOfStar(), new FormOfHolding(), new FormOfPrices(), new FormOfTold(all),
            new FormsOfKinds(all),
            new FormsOfTables(),
            new Generic(typeof(Id<>), typeof(FormOfId<>)), new Generic(typeof(Key<>), typeof(FormOfKey<>)),
            new Generic(typeof(Role<>), typeof(FormOfRole<>), all), new Generic(typeof(Seq<>), typeof(FormOfSeq<>)),
        },
    };

    /// <summary>The form of a type with a type inside: every Id has the same.</summary>
    private sealed class Generic(Type type, Type form, params object[] needs) : JsonConverterFactory
    {
        public override bool CanConvert(Type asked) => asked.IsGenericType && asked.GetGenericTypeDefinition() == type;
        public override JsonConverter CreateConverter(Type asked, JsonSerializerOptions options) =>
            (JsonConverter)Activator.CreateInstance(form.MakeGenericType(asked.GetGenericArguments()), needs)!;
    }
}
