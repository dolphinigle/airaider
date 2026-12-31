using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>What must be true of feelings and families, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<TraitInLove>((reading, row) => reading.Find(new Key<Trait>(row.Key.Name)) is null ? ["there is no trait of this name."] : []);
        to.Check<Tie>(OfTie);
        to.Check<RelationNumbers>(OfNumbers);
    }

    private static IEnumerable<string> OfTie(Reading reading, Tie tie)
    {
        if (tie.Up is null != tie.Down is null) yield return "it needs both ways, up and down, or none.";
        if (reading.Defs<Tie>().Count(other => (other.Up, other.Down) == (tie.Up, tie.Down)) > 1) yield return "another row lies the same way.";
        if (tie is { Up: null, Weight: > 0 }) yield return "nobody can be made what has no way.";
        if (!reading.Defs<Tie>().Any(other => other.Up is null)) yield return "no row says what everybody further apart is.";
    }

    private static IEnumerable<string> OfNumbers(Reading reading, RelationNumbers numbers)
    {
        if (numbers.Meetings.WeightByChemistry.Count != numbers.Chemistry.Most + 1) yield return "\"weightByChemistry\" needs one for each chemistry from 0 to the most.";
        if (numbers.Meetings.BeginsByTies.Count == 0) yield return "\"beginsByTies\" is empty.";
        if (!numbers.Statuses.Select(one => one.Status).Order().SequenceEqual(Enum.GetValues<Status>().Where(status => status != Status.None).Order())) yield return "\"statuses\" needs each status once.";
        if (!numbers.Statuses.OrderBy(one => one.Status).Select(one => one.From).SequenceEqual(numbers.Statuses.Select(one => one.From).Order())) yield return "a better status needs a better opinion.";
        if (numbers.Statuses.Any(one => one.From <= numbers.Holds && one.From >= -numbers.Holds)) yield return "a status must begin further from nothing than it holds.";
    }
}
