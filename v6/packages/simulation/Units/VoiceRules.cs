using Misfits.Core;

namespace Misfits.Units;

/// <summary>What must be true of the voices, of when somebody speaks, and of the lists of names.</summary>
internal static class VoiceRules
{
    public static void Add(Registry to)
    {
        to.Check<Voice>(OfVoice);
        to.Check<Moment>((_, moment) => moment.Who.Count == 0 || moment.Who.Any(who => who is not (Standing.Merc or Standing.Thrall)) ? ["it is for mercs, thralls or both."] : []);
        to.Check<Moment>((reading, moment) => moment.FromAi < 0 || moment.FromAi > reading.The<UnitNumbers>().MostLines ? ["\"fromAi\" is no more lines than the player may write."] : []);
        to.Check<FigureSound>((_, sound) => sound.Sound is null != sound.Group is null ? ["a sound has a group; silence has neither."] : []);
        to.Check<FigureSound>((_, sound) => sound.AlsoCalled.Prepend(sound.Called).Where(name => name != name.Trim().ToLowerInvariant()).Select(name => $"\"{name}\" is written small: names from an AI are compared like that."));
        to.Check<NameList>(OfNames);
    }

    private static IEnumerable<string> OfVoice(Reading reading, Voice voice)
    {
        if (voice.Archetype is null == voice.Disposition is null) yield return "it is of an archetype or of a disposition, one of them.";
        if (voice.Archetype is { } archetype && !reading.Def(archetype).Genders.Contains(voice.Gender)) yield return $"no {voice.Gender} is {archetype}.";
        if (reading.Defs<Voice>().Any(other => other.Key != voice.Key && (other.Gender, other.Archetype, other.Disposition) == (voice.Gender, voice.Archetype, voice.Disposition))) yield return "there is another one for the same people.";
        if (reading.Defs<Noise>().FirstOrDefault(noise => voice.Clips.GetValueOrDefault(noise.Key) < 1) is { } missing) yield return $"it has no clip {missing.Key}.";
    }

    private static IEnumerable<string> OfNames(Reading reading, NameList list)
    {
        if (reading.Defs<Heritage>().Any(heritage => heritage.People == list.People) && !reading.Defs<Heritage>().Any(heritage => heritage.Lists.Contains(list.Key))) yield return "no heritage names it, so nobody ever has one of its names.";
        if (list.Family.Count == 0 || list.Family.Distinct().Count() != list.Family.Count) yield return "it needs family names, none twice.";
        foreach (Gender gender in Enum.GetValues<Gender>())
        {
            Seq<NameSource> sources = list.Given.For(gender);
            if (sources.Sum(source => source.Share.Parts) != Share.Whole) yield return $"the shares of its names for a {gender} don't make a whole.";
            string[] names = [.. sources.SelectMany(source => source.Names)];
            if (sources.Any(source => source.Names.Count == 0) || names.Distinct().Count() != names.Length) yield return $"it needs names for a {gender}, none twice.";
        }
    }
}
