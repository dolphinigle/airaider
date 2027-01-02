using System.Globalization;
using System.Text.RegularExpressions;
using Misfits.Core;

namespace Misfits.Asks;

/// <summary>A field of an answer and its check. What passes comes out clean; what doesn't leaves the field to its stand-in.</summary>
public sealed partial class Field
{
    private readonly Func<Seq<string>, IEnumerable<string>?> _check;

    private Field(FieldForm form, Func<Seq<string>, IEnumerable<string>?> check) => (Form, _check) = (form, check);

    public FieldForm Form { get; }
    public string Name => Form.Name;

    /// <summary>What of it counts, clean; nothing if it fails.</summary>
    public Seq<string>? Checked(Seq<string> texts) => _check(texts)?.ToSeq() is { Count: > 0 } good ? good : null;

    /// <summary>Something said or told.</summary>
    /// <param name="speakers">Their names may stand before it ("Ann: …"), and are taken off.</param>
    public static Field Text(string name, int mostLetters, int leastLetters = 1, int mostWords = int.MaxValue, bool mayHaveDigits = true, Seq<string>? speakers = null) =>
        One(new(name, FieldSort.Text) { Longest = mostLetters, Shortest = leastLetters > 1 ? leastLetters : null, Words = mostWords < int.MaxValue ? mostWords : null, HasNoDigits = !mayHaveDigits, Speakers = speakers ?? [] },
            text => Told(text, mostLetters, speakers) is { } clean && clean.Length >= leastLetters && clean.Split(' ').Length <= mostWords && (mayHaveDigits || !clean.Any(char.IsDigit)) ? clean : null);

    /// <summary>Several things one can say, in the order of the answer. A bad one is passed over.</summary>
    public static Field Texts(string name, int mostLetters, int most) => new(new(name, FieldSort.Texts) { Longest = mostLetters, Most = most }, texts => texts.Select(text => Told(text, mostLetters, [])).OfType<string>().Where(text => text.Length > 0).Take(most));

    /// <summary>Words of the AI's side that it gets back as they are when it goes on with the thing. Nobody else reads them.</summary>
    public static Field AsItIs(string name, int mostLetters) => One(new(name, FieldSort.AsItIs) { Longest = mostLetters }, text => text.Length <= mostLetters ? text : null);

    /// <summary>Exactly so many, each checked by whoever asks for them: what comes back is taken.</summary>
    public static Field Each(string name, int howMany, Func<string, string?> check) => AllOf(new(name, FieldSort.Other) { Most = howMany }, howMany, check);

    /// <summary>Exactly so many names, in the order they were asked for.</summary>
    public static Field NamesOf(string name, int howMany, int mostLetters, int mostWords = 3) =>
        AllOf(new(name, FieldSort.Names) { Most = howMany, Longest = mostLetters, Words = mostWords }, howMany, text => Called(text, mostLetters, mostWords));

    private static Field AllOf(FieldForm form, int howMany, Func<string, string?> check) => new(form, texts => texts.Select(check).OfType<string>().ToList() is var good && good.Count == howMany && texts.Count == howMany ? good : null);

    /// <summary>A name somebody or something gets: Latin letters, no digits.</summary>
    public static Field NameOf(string name, int mostLetters, int mostWords = 3) =>
        One(new(name, FieldSort.Name) { Longest = mostLetters, Words = mostWords }, text => Called(text, mostLetters, mostWords));

    private static string? Called(string text, int mostLetters, int mostWords) =>
        Clean(text.TrimEnd('.', ' '), []).TrimEnd('.') is var clean && clean.Length <= mostLetters && clean.Split(' ').Length <= mostWords && LatinName().IsMatch(clean) ? clean : null;

    /// <summary>One of those that were dealt: a background, a speaker, a face.</summary>
    public static Field OneOf(string name, Seq<string> dealt) => One(new(name, FieldSort.OneOf) { Of = dealt }, text => Find(text, dealt));

    /// <summary>Several of those that were dealt, all different, in the order of the answer. One that wasn't dealt is passed over.</summary>
    public static Field SomeOf(string name, Seq<string> dealt, int least, int most) => new(new(name, FieldSort.SomeOf) { Of = dealt, Least = least, Most = most }, texts =>
        texts.Select(text => Find(text, dealt)).OfType<string>().Distinct().Take(most).ToList() is var picks && picks.Count >= least ? picks : null);

    /// <summary>One of a fixed list; the AI may write it a little differently, or use another name for it.</summary>
    public static Field NameFrom(string name, Seq<string> list, IReadOnlyDictionary<string, string>? otherNames = null) =>
        One(new(name, FieldSort.Nearest) { Of = list }, text => Find(text, list) ?? Find(otherNames?.FirstOrDefault(other => IsSame(other.Key, text)).Value ?? "", list) ?? Nearest(text, list));

    /// <summary>One thing, checked by whoever asks for it: what comes back is taken.</summary>
    public static Field Checked(string name, Func<string, string?> check) => One(new(name, FieldSort.Other), check);

    /// <summary>The number of a drawn or recorded file.</summary>
    public static Field FileNumber(string name) => One(new(name, FieldSort.Other), text => int.TryParse(text, NumberStyles.None, CultureInfo.InvariantCulture, out int number) && number > 0 ? text : null);

    private const string NotSaid = "{}<>[]_#|`\\";

    private static string? Told(string text, int mostLetters, Seq<string>? speakers) => Clean(text, speakers ?? []) is var clean && clean.Length <= mostLetters && !clean.AsSpan().ContainsAny(NotSaid) ? clean : null;

    private static Field One(FieldForm form, Func<string, string?> check) => new(form, texts => texts.Count == 1 && check(texts[0]) is { } good ? [good] : null);

    private static string? Find(string text, Seq<string> dealt) => dealt.FirstOrDefault(one => IsSame(one, text));

    private static bool IsSame(string one, string other) => string.Equals(one.Trim(), other.Trim(), StringComparison.OrdinalIgnoreCase);

    /// <summary>The one that is spelled most like it, if it is no more than a slip and no other is as near.</summary>
    private static string? Nearest(string text, Seq<string> list)
    {
        const int LettersPerSlip = 4;
        List<(string Name, int Slips)> near = [.. list.Select(name => (name, Slips: Slips(name.ToLowerInvariant(), text.Trim().ToLowerInvariant()))).OrderBy(one => one.Slips).Take(2)];
        return near.Count > 0 && near[0].Slips <= near[0].Name.Length / LettersPerSlip && (near.Count == 1 || near[0].Slips < near[1].Slips) ? near[0].Name : null;
    }

    // How many letters have to be put in, taken out or changed.
    private static int Slips(string one, string other)
    {
        int[] row = [.. Enumerable.Range(0, other.Length + 1)];
        for (int i = 1; i <= one.Length; i++)
        {
            int before = row[0];
            row[0] = i;
            for (int j = 1; j <= other.Length; j++) (before, row[j]) = (row[j], Math.Min(Math.Min(row[j], row[j - 1]) + 1, before + (one[i - 1] == other[j - 1] ? 0 : 1)));
        }
        return row[^1];
    }

    /// <summary>"Ann (laughing): 'Let's  go.'" becomes "Let's go."</summary>
    private static string Clean(string text, Seq<string> speakers)
    {
        string clean = Spaces().Replace(text, " ").Trim();
        foreach (string label in speakers.SelectMany(speaker => new[] { speaker, speaker.Split(' ')[0] }).Where(label => label != ""))
        {
            Match before = Regex.Match(clean, $@"^{Regex.Escape(label)}\s*(\([^)]*\))?\s*:\s*", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
            if (!before.Success) continue;
            clean = clean[before.Length..];
            break;
        }
        foreach ((char open, char close) in new[] { ('"', '"'), ('\'', '\''), ('“', '”'), ('‘', '’'), ('„', '“'), ('«', '»') })
            if (clean.Length > 1 && clean[0] == open && clean[^1] == close) return clean[1..^1].Trim();
        return clean;
    }

    [GeneratedRegex(@"\s+")]
    private static partial Regex Spaces();

    [GeneratedRegex(@"^[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F' .-]*$")]
    private static partial Regex LatinName();
}
