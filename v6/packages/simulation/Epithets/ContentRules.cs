using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>What must be true of epithets, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to) => to.Check<Epithet>((reading, epithet) => Faults(reading, epithet));

    private static IEnumerable<string> Faults(Reading reading, Epithet epithet)
    {
        if (epithet.When.Count == 0) yield return "it needs a deed.";
        if (epithet.When.OfType<Told>().Any(told => !Noting.Heard.Contains(told.Fact))) yield return $"nobody notes that here. What can be heard: {string.Join(", ", Noting.Heard)}.";
        if (epithet.OnlyFor is not (null or Standing.Merc or Standing.Thrall)) yield return "only mercs and thralls earn one.";
        if (epithet.NamedBy == NamedBy.ItsSkill != epithet.Skill is not null) yield return "\"skill\" and \"namedBy\": \"itsSkill\" go together.";
        if (reading.Defs<Epithet>().Any(other => other != epithet && other.Order == epithet.Order)) yield return $"two have the order {epithet.Order}.";
    }
}
