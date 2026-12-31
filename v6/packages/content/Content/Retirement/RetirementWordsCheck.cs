using Misfits.Core;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Content;

/// <summary>Whether whoever retires has all their letter needs: words for each life they may lead, as many greetings as are dealt, and each memory as often as it says.</summary>
public sealed class RetirementWordsCheck : WordsCheck
{
    private RetirementWordsCheck(Rules rules, string contentFolder, string language) : base(rules, contentFolder, language) { }

    public static Seq<Fault> Of(Rules rules, string contentFolder, string language)
    {
        RetirementWordsCheck check = new(rules, contentFolder, language);
        foreach (IGrouping<Key<Archetype>, LetterVoice> voices in check.Reading.Defs<LetterVoice>().GroupBy(voice => voice.Archetype)) check.OfArchetype(voices.Key, [.. voices]);
        check.NobodysFiles([RetirementWords.Lives, RetirementWords.Letters], []);
        return check.Faults;
    }

    private void OfArchetype(Key<Archetype> archetype, LetterVoice[] voices)
    {
        Dictionary<string, int> lives = [], texts = [];
        Dictionary<string, Seq<string>> holes = [];
        foreach (LetterVoice voice in voices)
        {
            foreach (bool isMaster in new[] { false, true })
                foreach (Key<Skill> skill in Reading.Defs<Skill>().Select(skill => skill.Key)) lives[RetirementWords.LivesKey(voice.Gender, skill, isMaster)] = voice.LivesOf(skill, isMaster).Count;
            texts[RetirementWords.GreetingsKey(voice.Gender)] = voice.Greetings;
            foreach (LetterMemory memory in Reading.Defs<LetterMemory>())
            {
                string key = RetirementWords.MemoryKey(voice.Gender, memory.Key);
                (texts[key], holes[key]) = (memory.Versions, memory.With);
            }
        }
        Each<string[][]>(Words, $"{RetirementWords.Lives}/{archetype}", lives.Keys, (key, written) =>
            written.Length != lives[key] || written.Any(life => life.Length != 3) ? [$"it needs {lives[key]} lives: greeting, life, farewell."]
                : written.SelectMany(life => OfText(life[0]).Concat(OfText(life[1], $"{{{RetirementWords.Zone}}}")).Concat(OfText(life[2]))));
        Each<string[]>(Words, $"{RetirementWords.Letters}/{archetype}", texts.Keys, (key, written) =>
            written.Length != texts[key] ? [$"it needs {texts[key]} texts."] : written.SelectMany(text => OfText(holes.GetValueOrDefault(key, []).Aggregate(text, (left, slot) => left.Replace($"{{{slot}}}", "", StringComparison.Ordinal)))));
    }
}
