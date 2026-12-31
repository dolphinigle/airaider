using Misfits.Core;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Factions;

/// <summary>What must be true of the factions, beyond their form.</summary>
internal static class ContentRules
{
    private const int EnvoysOfAGender = 4;

    public static void Add(Registry to)
    {
        to.Check<Faction>((reading, faction) => OfFaction(reading, faction));
        to.Check<Country>((reading, country) => reading.Defs<Faction>().Any(faction => faction.Country == country.Key) ? [] : ["no faction has this country."]);
        to.Check<EnvoyVoice>((reading, voice) => reading.Defs<EnvoyVoice>().Any(other => other != voice && other.Faction == voice.Faction && other.Gender == voice.Gender) ? ["another voice is theirs."] : []);
    }

    private static IEnumerable<string> OfFaction(Reading reading, Faction faction)
    {
        if (!reading.Defs<Country>().Any(country => country.Key == faction.Country)) yield return "it has no country.";
        if (!reading.Defs<EnemyKind>().Any(kind => kind.Key == faction.AsEnemies)) yield return "no enemies come from it.";
        if (faction.Skills.Count == 0 || faction.Goods.Count == 0 || faction.Backgrounds.Count == 0 || faction.Traits.Count == 0) yield return "it needs skills, traits, backgrounds and goods it likes.";
        foreach (Faction other in reading.Defs<Faction>().Where(other => other != faction))
        {
            if (other.People == faction.People) yield return $"{other.Key} has the same people.";
            if (other.Crown == faction.Crown) yield return $"{other.Key} teaches the same building.";
            foreach (Key<Skill> skill in faction.Skills.Where(skill => other.Skills.Contains(skill))) yield return $"{other.Key} asks for {skill}, too.";
        }
        foreach (Gender gender in Enum.GetValues<Gender>())
            if (reading.Defs<Envoy>().Count(envoy => envoy.Faction == faction.Key && envoy.Gender == gender) != EnvoysOfAGender) yield return $"it needs {EnvoysOfAGender} envoys who are a {gender}.";
    }
}
