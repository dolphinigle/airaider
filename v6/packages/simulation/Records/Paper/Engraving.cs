using Misfits.Core;

namespace Misfits.Records;

public enum EngravingKind
{
    /// <summary>A picture without words.</summary>
    Large,
    Advert,
    News,
}

/// <summary>A picture the newspaper prints where it has room, most with a line under them.</summary>
public sealed record Engraving(Key<Engraving> Key, EngravingKind Kind) : IRow<Engraving>, IWorded
{
    public IEnumerable<string> Words => Kind == EngravingKind.Large ? [] : ["line"];
}

public sealed record Engraved(EngravingKind Kind, int Many);

/// <summary>A story of so few stars leaves room beside it.</summary>
public sealed record EngravedBeside(Star Star, EngravingKind Kind, int Many);

/// <summary>So often.</summary>
internal sealed record Printed(int Times);

internal static class Engravings
{
    /// <summary>By dice among those that were printed least often: all are seen once before one comes twice. Each counts as printed, whether the page has room for it or not.</summary>
    public static IEnumerable<Key<Engraving>> Print(Change change, Dice dice, Engraved what)
    {
        Key<Engraving>[] chosen = [.. dice.Shuffle(change.Now.Defs<Engraving>().Where(row => row.Kind == what.Kind).Select(row => row.Key)).OrderBy(one => TimesPrinted(change.Now, one)).Take(what.Many)];
        foreach (Key<Engraving> one in chosen) change.Put(RecordState.Engraved, one, new(TimesPrinted(change.Now, one) + 1));
        return chosen;
    }

    private static int TimesPrinted(Reading reading, Key<Engraving> one) => reading.Row(RecordState.Engraved.Table, one)?.Times ?? 0;
}
