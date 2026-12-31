using Misfits.Core;
using Misfits.Units;

namespace Misfits.Retirement;

internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<KeepsRetired>((_, keeps) => keeps.ByTier.Count == 0 || keeps.ByTier.Any(most => most <= 0) ? ["it says how many it keeps track of at each tier."] : []);
        to.Check<NewHome>((_, home) => home.Zones.Count == 0 ? ["no country has such a home."] : []);
        to.Check<NewJob>((_, job) => job.Homes.Count == 0 ? ["it has no home."] : []);
        to.Check<LetterMemory>((_, memory) => memory.Versions < 1 ? ["nothing is written for it."] : []);
        to.Check<LetterVoice>(OfVoice);
        to.Check<Archetype>((reading, archetype) => archetype.Genders.Where(gender => reading.Defs<LetterVoice>().Count(voice => (voice.Archetype, voice.Gender) == (archetype.Key, gender)) != 1)
            .Select(gender => $"it needs one row in retirement/voices for a {gender}, or nobody like that can retire."));
        to.Check<RetirementNumbers>(OfNumbers);
    }

    private static IEnumerable<string> OfVoice(Reading reading, LetterVoice voice)
    {
        if (voice.Greetings < 1) yield return "it has no greeting that goes with any life.";
        foreach (Key<Skill> skill in reading.Defs<Skill>().Select(skill => skill.Key).Where(skill => !(voice.Low.GetValueOrDefault(skill)?.Count > 0 && voice.High.GetValueOrDefault(skill)?.Count > 0)))
            yield return $"whoever is best at {skill} has no life to lead, low or high.";
        foreach (Life life in voice.Low.Values.Concat(voice.High.Values).SelectMany(lives => lives).Where(life => !reading.Def(life.Job).Homes.Contains(life.Home)))
            yield return $"no {life.Job} lives in a {life.Home}.";
    }

    private static IEnumerable<string> OfNumbers(Reading reading, RetirementNumbers numbers)
    {
        if (numbers.LeastMemories > numbers.MostMemories) yield return "a letter tells at least as much as it may.";
        RetirementMoments moments = numbers.Moments;
        foreach (Moment moment in new[] { moments.ClosestRetired, moments.ComradeRetired, moments.ClosestIsBack, moments.ComradeIsBack, moments.IAmBack }.Select(reading.Def))
            if (moment.By != LinesBy.Voice) yield return $"what is said at {moment.Key} can't depend on a skill.";
    }
}
