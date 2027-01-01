using Misfits.Core;
using Misfits.Epithets;
using Misfits.Units;

namespace Misfits.Content;

/// <summary>Whether everybody who can earn an epithet has names for it, whatever they do best.</summary>
public sealed class EpithetWordsCheck : WordsCheck
{
    private EpithetWordsCheck(Rules rules, string contentFolder, string language) : base(rules, contentFolder, language) { }

    public static Seq<Fault> Of(Rules rules, string contentFolder, string language)
    {
        EpithetWordsCheck check = new(rules, contentFolder, language);
        Reading reading = check.Reading;
        foreach (Archetype archetype in reading.Defs<Archetype>()) check.OfVoice(Standing.Merc, archetype.Key.Name, archetype.Genders);
        foreach (Disposition disposition in reading.Defs<Disposition>()) check.OfVoice(Standing.Thrall, disposition.Key.Name, [Gender.Man, Gender.Woman]);
        check.NobodysFiles([EpithetWords.Mercs, EpithetWords.Thralls], []);
        return check.Faults;
    }

    private void OfVoice(Standing standing, string voice, Seq<Gender> genders)
    {
        Dictionary<string, HashSet<string>> crafts = [];
        foreach (IGrouping<string, Epithet> names in Reading.Defs<Epithet>().Where(epithet => standing == (epithet.OnlyFor ?? standing)).GroupBy(epithet => epithet.NamesAre))
            foreach (Gender gender in genders) crafts[EpithetWords.KeyOf(gender, names.Key)] = [.. names.SelectMany(epithet => Reading.CraftsOf(epithet)).DefaultIfEmpty(EpithetWords.AnyCraft)];
        Each<Dictionary<string, string[]>>(Words, EpithetWords.FileOf(standing, voice), crafts.Keys, (key, written) =>
            [.. crafts[key].Except(written.Keys).Select(craft => $"it needs names for '{craft}'."), .. written.Keys.Except(crafts[key]).Select(craft => $"nobody is called by '{craft}' here."),
                .. written.Values.SelectMany(names => names.Length != Epithet.NamesEach ? [$"it needs {Epithet.NamesEach} names for each."] : names.SelectMany(name => OfText(name)))]);
    }
}
