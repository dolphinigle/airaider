using System.Globalization;
using System.Reflection;
using System.Text.Json;
using Misfits.Content;
using Misfits.Core;

namespace Misfits.Cli;

/// <summary>What was typed isn't understood. The message says what was expected.</summary>
internal sealed class NotUnderstood(string message) : Exception(message);

/// <summary>Turns typed words into the values a command or a page asks for: a number, a person by name, a good by key or name.</summary>
internal sealed class WordReader(Reading reading, Teller teller, IReadOnlyList<string> words)
{
    private const string Nothing = "-";
    private int _next;

    /// <summary>Words are parted by spaces; what stands in quotation marks or curly brackets is one word.</summary>
    public static IReadOnlyList<string> Split(string line)
    {
        List<string> words = [];
        for (int at = 0; at < line.Length;)
        {
            if (line[at] == ' ') { at++; continue; }
            int end = line[at] switch
            {
                '"' => line.IndexOf('"', at + 1) + 1,
                '{' => line.LastIndexOf('}') + 1,
                _ => line.IndexOf(' ', at) is >= 0 and var space ? space : line.Length,
            };
            if (end <= at) throw new NotUnderstood($"{line[at]} is never closed.");
            words.Add(line[at] == '"' ? line[(at + 1)..(end - 1)] : line[at..end]);
            at = end;
        }
        return words;
    }

    public object ReadAll(Type type)
    {
        object value = Read(type, null);
        if (_next < words.Count) throw new NotUnderstood($"Too many words from '{words[_next]}' on.");
        return value;
    }

    /// <summary>A command or a page's key takes a word for each of its parts; everything smaller is one word.</summary>
    private object Read(Type type, string? name)
    {
        if (type == typeof(TheGame)) return default(TheGame);
        if (IsOneWord(type)) return OneWord(type, Take(name ?? KindOf(type)))!;
        if (_next < words.Count && words[_next][0] == '{') return Json(type, words[_next++]);
        ConstructorInfo made = type.GetConstructors()[0];
        return made.Invoke([.. made.GetParameters().Select(part => _next == words.Count && part.HasDefaultValue ? part.DefaultValue : Part(part))]);
    }

    private object? Part(ParameterInfo part)
    {
        if (_next < words.Count && words[_next] == Nothing && new NullabilityInfoContext().Create(part).ReadState == NullabilityState.Nullable)
        {
            _next++;
            return null;
        }
        return Read(Nullable.GetUnderlyingType(part.ParameterType) ?? part.ParameterType, Printer.Plain(part.Name!));
    }

    private string Take(string what) => _next < words.Count ? words[_next++] : throw new NotUnderstood($"Missing: {what}.");

    private static bool IsOneWord(Type type) => type.IsPrimitive || type.IsEnum || type == typeof(string) || type == typeof(Amount) || type == typeof(Share)
        || typeof(IId).IsAssignableFrom(type) || typeof(IKey).IsAssignableFrom(type) || IsSeq(type) || type.IsAbstract;

    /// <summary>An Id of a Unit is a unit.</summary>
    private static string KindOf(Type type) => Printer.Plain((type.IsGenericType ? type.GetGenericArguments()[0] : type).Name).ToLowerInvariant();

    private static bool IsSeq(Type type) => type.IsGenericType && type.GetGenericTypeDefinition() == typeof(Seq<>);

    private object? OneWord(Type type, string word)
    {
        if (type == typeof(string)) return word;
        if (type == typeof(bool)) return word switch { "yes" => true, "no" => false, _ => throw new NotUnderstood($"'{word}' should be yes or no.") };
        if (type == typeof(Amount)) return new Amount(Parts(word, 2));
        if (type == typeof(Share)) return new Share(Parts(word.TrimEnd('%'), 3));
        if (type.IsPrimitive) return Convert.ChangeType(Parts(word, 0), type, CultureInfo.InvariantCulture);
        if (type.IsEnum) return Enum.TryParse(type, word, ignoreCase: true, out object? value) ? value : throw new NotUnderstood($"'{word}' is none of: {string.Join(", ", Enum.GetNames(type))}.");
        if (typeof(IId).IsAssignableFrom(type)) return Thing(type, word);
        if (typeof(IKey).IsAssignableFrom(type)) return Row(type, word);
        if (IsSeq(type) && word[0] is not '[') return Several(type, word);
        return Json(type, word);
    }

    /// <summary>12.5 with two places is 1250.</summary>
    private static long Parts(string word, int places) =>
        decimal.TryParse(word, NumberStyles.Number, CultureInfo.InvariantCulture, out decimal number) && number * (long)Math.Pow(10, places) is var parts && parts == decimal.Truncate(parts)
            ? (long)parts : throw new NotUnderstood($"'{word}' isn't a number this can take.");

    /// <summary>Ann, or #3, or Ann#3 when there are two.</summary>
    private object Thing(Type type, string word)
    {
        Called called = reading.Rules.All.CalledOf(type.GetGenericArguments()[0]);
        IId[] all = [.. called.All(reading)];
        int mark = word.LastIndexOf('#');
        IId[] found = int.TryParse(word[(mark + 1)..], out int number)
            ? [.. all.Where(one => one.Number == number)]
            : [.. all.Where(one => IsSame(teller.Says(reading, called.Name(reading, one)), word))];
        string kind = KindOf(type);
        return found switch
        {
            [var one] => one,
            [] => throw new NotUnderstood($"There is no {kind} '{word}'."),
            _ => throw new NotUnderstood($"More than one {kind} is called '{word}': {string.Join(", ", found.Select(one => $"#{one.Number}"))}."),
        };
    }

    private object Row(Type type, string word)
    {
        ContentKind kind = reading.Rules.All.ContentOf(type.GetGenericArguments()[0]);
        string? key = kind.Has(word) ? word : kind.All.Select(row => row.Key).FirstOrDefault(row => IsSame(teller.Tell(reading, Line.Of($"{kind.Path}/{row}/name")), word));
        return key is null ? throw new NotUnderstood($"There is no {kind.Path}/{word}.") : Activator.CreateInstance(type, key)!;
    }

    private object Several(Type type, string word)
    {
        Type inside = type.GetGenericArguments()[0];
        object?[] all = word == Nothing ? [] : [.. word.Split(',').Select(one => OneWord(inside, one))];
        Array rows = Array.CreateInstance(inside, all.Length);
        for (int at = 0; at < all.Length; at++) rows.SetValue(all[at], at);
        return typeof(Seq).GetMethod(nameof(Seq.ToSeq))!.MakeGenericMethod(inside).Invoke(null, [rows])!;
    }

    private object Json(Type type, string word)
    {
        try { return JsonSerializer.Deserialize(word, type, reading.Rules.Form) ?? throw new NotUnderstood($"'{word}' is nothing."); }
        catch (JsonException fault) { throw new NotUnderstood($"{Printer.Plain(type.Name)}: {fault.Message}"); }
    }

    private static bool IsSame(string name, string word) => string.Equals(name, word, StringComparison.OrdinalIgnoreCase);
}
