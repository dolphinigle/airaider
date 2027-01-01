using System.Collections;
using System.Collections.Concurrent;
using System.Reflection;

namespace Misfits.Core;

/// <summary>One thing as the game keeps it: a row of a table, or a part without rows.</summary>
public readonly record struct KeptRow(object? Key, object Value);

/// <summary>Who is named where, in all that is kept: also in what a module keeps that is written after this. For clearing out, which must miss nobody.</summary>
public static class Mentions
{
    private static readonly ConcurrentDictionary<Type, FieldInfo[]> Fields = [];

    public static IEnumerable<KeptRow> AllThatIsKept(this Reading reading)
    {
        foreach (object part in reading.AllParts())
            if (part is IDictionary rows)
                foreach (DictionaryEntry row in rows) yield return new(row.Key, row.Value!);
            else yield return new(null, part);
    }

    /// <summary>Every id in it once, of whatever kind, however deep.</summary>
    public static IReadOnlyList<object> IdsIn(params ReadOnlySpan<object?> these)
    {
        List<object> found = [];
        HashSet<object> known = [];
        Stack<object> left = [];
        foreach (object? one in these) Add(one);
        while (left.TryPop(out object? next))
            if (next is IEnumerable many)
                foreach (object? one in many) Add(one);
            else
                foreach (FieldInfo field in FieldsOf(next.GetType())) Add(field.GetValue(next));
        return found;

        void Add(object? one)
        {
            if (one is IId)
            {
                if (known.Add(one)) found.Add(one);
            }
            else if (one is not null && !IsPlain(one.GetType())) left.Push(one);
        }
    }

    private static FieldInfo[] FieldsOf(Type type) => Fields.GetOrAdd(type, static type =>
    {
        List<FieldInfo> fields = [];
        for (Type? at = type; at is not null; at = at.BaseType)
            fields.AddRange(at.GetFields(BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly).Where(field => !IsPlain(field.FieldType)));
        return [.. fields];
    });

    /// <summary>A number, a word, a key of content: no id is in it.</summary>
    private static bool IsPlain(Type type) => type.IsPrimitive || type.IsEnum || type == typeof(string) || type == typeof(Type) || type.IsAssignableTo(typeof(IKey));
}
