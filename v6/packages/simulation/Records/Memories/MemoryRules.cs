using Misfits.Core;
using Misfits.Relations;

namespace Misfits.Records;

/// <summary>What the content of the memories must fulfil.</summary>
internal static class MemoryRules
{
    public static void Add(Registry to)
    {
        to.Check<MemoryKind>((_, kind) => OfKind(kind));
        to.Check<RecordNumbers>((reading, _) => [.. OfAllKinds(reading), .. OfTheClose(reading)]);
    }

    private static IEnumerable<string> OfKind(MemoryKind kind)
    {
        if (kind.Sides.Count == 0) yield return "nobody remembers it.";
        if (kind.Sides.Select(side => side.Role).Distinct().Count() != kind.Sides.Count) yield return "one role has two sides.";
        if (kind.What is not (Happening.InTheNews or Happening.InWords) && kind.Sides.Any(side => side.Rarity is null)) yield return "nothing says how rare it is.";
        foreach (string unknown in kind.Sides.SelectMany(side => side.Seconds).SelectMany(second => second.Needs).Where(need => !Recollections.Slots.Contains(need)).Distinct())
            yield return $"a second line needs \"{unknown}\", and no memory knows that.";
    }

    private static IEnumerable<string> OfAllKinds(Reading reading) =>
        Enum.GetValues<Happening>().Where(what => !reading.Defs<MemoryKind>().Any(kind => kind.What == what)).Select(what => $"no kind of memory is for {what}.");

    /// <summary>Whatever somebody is to somebody, there is one word for it.</summary>
    private static IEnumerable<string> OfTheClose(Reading reading)
    {
        Closeness[] all = [.. Enum.GetValues<Bond>().Select(bond => new Closeness(bond, null)), .. reading.Defs<Tie>().Select(tie => new Closeness(null, tie.Key))];
        return all.Where(one => reading.Defs<CloseOne>().Count(row => (row.Bond, row.Tie) == (one.Bond, one.Tie)) != 1).Select(one => $"{one} must be called by exactly one row of records/close-ones.");
    }
}
