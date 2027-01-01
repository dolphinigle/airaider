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
        to.Check<FavourStep>(OfStep);
        to.Check<RelationKind>((_, kind) => kind.Brings.Count == 0 ? ["it brings no work."] : []);
        to.Check<FactionNumbers>(OfNumbers);
        to.Check<Country>((reading, country) => reading.Defs<Faction>().Any(faction => faction.Country == country.Key) ? [] : ["no faction has this country."]);
        to.Check<EnvoyVoice>((reading, voice) => reading.Defs<EnvoyVoice>().Any(other => other != voice && other.Faction == voice.Faction && other.Gender == voice.Gender) ? ["another voice is theirs."] : []);
    }

    private static IEnumerable<string> OfStep(Reading reading, FavourStep step)
    {
        if (step.From is null && reading.Defs<FavourStep>().Any(other => other != step && other.From is null)) yield return "another step is the lowest.";
        if (reading.Defs<FavourStep>().Any(other => other != step && other.From == step.From && step.From is not null)) yield return "another step begins with the same favour.";
        if (step.Gift is null != (step.GiftWork == Amount.Zero)) yield return "a gift needs both what it is like and what it is worth.";
        if ((step.Gift is not null || step.PeopleTake > Share.None) && !(step.From > Amount.Zero)) yield return "nobody gives anything for so little.";
        if (step.NamedBy.Count > 0 && step.NamedBy.Count != reading.Defs<Faction>().Count) yield return "either all factions have a word of their own for it, or none.";
    }

    private static IEnumerable<string> OfNumbers(Reading reading, FactionNumbers numbers)
    {
        if (numbers.Decay.Count == 0 || !numbers.Decay.Select(point => point.At).SequenceEqual(numbers.Decay.Select(point => point.At).Order())) yield return "\"decay\" needs its points in the order of their favour.";
        if (!reading.Defs<FavourStep>().Any(step => step.From is null)) yield return "no step is for the least favour.";
        if (numbers.Deals.EnoughShares < 1) yield return "\"enoughShares\" is at least one.";
        if (numbers.Between.Shortest < 1 || numbers.Between.Longest < numbers.Between.Shortest) yield return "a war lasts at least a week, and at longest no less than at shortest.";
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
