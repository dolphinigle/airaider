using System.Globalization;
using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What the AI says of how an attack is done and what flies, for somebody whose figures are drawn for them alone.</summary>
internal static class SeenFromAi
{
    private const string Way = "attack way", Flies = "attack flies", Count = "attack flies-count", Together = "attack flies-together", Path = "attack flies-path", Colour = "attack flies-colour", Sheds = "attack sheds", Yes = "yes", No = "no";

    /// <param name="figures">Those whose poses are new.</param>
    public static IEnumerable<Field> Form(AttackSeenWords words, IEnumerable<Figure> figures) => !figures.Contains(Figure.Attack) ? [] :
    [
        Field.NameFrom(Way, words.Ways),
        Field.NameFrom(Flies, words.Flying),
        Field.OneOf(Count, Enumerable.Range(1, words.MostAtOnce).Select(count => count.ToString(CultureInfo.InvariantCulture)).ToSeq()),
        Field.OneOf(Together, [Yes, No]),
        Field.NameFrom(Path, words.Paths),
        Field.Checked(Colour, text => Look.IsColour(text.Trim()) ? text.Trim().ToLowerInvariant() : null),
        Field.NameFrom(Sheds, words.Sheds),
    ];

    /// <summary>None: it didn't say how the attack is done, and without that the rest is worth nothing.</summary>
    public static AttackSeen? Read(AttackSeenWords words, Func<string, Seq<string>?> answer)
    {
        return Said(Way) is not { } way ? null : new(way) { Flies = Said(Flies) is { } what ? OfWhat(what) : null, Sheds = Said(Sheds) };

        string? Said(string field) => answer(field) is [var said] ? said : null;

        // The first path is the usual one.
        Flying OfWhat(string what) => new(what, int.Parse(Said(Count) ?? "1", CultureInfo.InvariantCulture), Said(Path) ?? words.Paths[0], Said(Together) == Yes) { Colour = Said(Colour) };
    }
}
