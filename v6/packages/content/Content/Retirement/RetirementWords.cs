using System.Text.RegularExpressions;
using Misfits.Core;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Content;

/// <summary>A letter as it is read, each part a paragraph of its own.</summary>
/// <param name="Life">What they do now.</param>
public sealed record LetterText(string Greeting, string Life, Seq<string> Memories, string Farewell);

/// <summary>What the retired write, and what is said of them. The letters of everybody are too many to hold open, so they are taken from the disk when somebody reads one.</summary>
public sealed partial class RetirementWords(string contentFolder, string language, Teller teller)
{
    /// <summary>Lives: "man/cooking/low" has a greeting, the life and a farewell for each. Letters: "man/greetings", "man/memory/love".</summary>
    internal const string Lives = "retirement/lives", Letters = "retirement/letters";
    internal const string Zone = "zone";

    private readonly BigWords _words = new(contentFolder, language);
    private readonly PeopleWords _people = new(contentFolder, language);

    /// <summary>None: they never retired, or their words are missing, which the check finds before a player does.</summary>
    public LetterText? LetterOf(Reading reading, Id<Unit> unit) => reading.EpilogueOf(unit) switch
    {
        { Letter: LetterFromAi letter } => new(letter.Greeting, letter.Life, letter.Memories, letter.Farewell),
        { Letter: WrittenLetter letter } epilogue => PutTogether(reading, epilogue, letter),
        _ => null,
    };

    /// <summary>What was said in the paper, and how it sounds. {B} is whom it is about.</summary>
    public SpokenLine? SaidIn(Reading reading, Remark remark)
    {
        if (remark.Says is { } says) return new(says, remark.Sounds);
        Seq<SpokenLine> lines = _people.LinesOf(remark.Tongue, reading.Unit(remark.By).Gender, reading.Def(remark.Moment));
        return lines.Count == 0 ? null : lines[remark.Line % lines.Count];
    }

    internal static string LivesKey(Gender gender, Key<Skill> best, bool isMaster) => $"{PeopleWords.NameOf(gender)}/{best}/{(isMaster ? "high" : "low")}";
    internal static string GreetingsKey(Gender gender) => $"{PeopleWords.NameOf(gender)}/greetings";
    internal static string MemoryKey(Gender gender, Key<LetterMemory> memory) => $"{PeopleWords.NameOf(gender)}/memory/{memory}";

    private LetterText? PutTogether(Reading reading, Epilogue epilogue, WrittenLetter letter)
    {
        LetterVoice voice = reading.Def(letter.Voice);
        if (_words.Find<string[][]>($"{Lives}/{voice.Archetype}", LivesKey(voice.Gender, letter.Life.BestSkill, letter.Life.IsMaster))?[letter.Life.Number] is not [var hello, var life, var goodbye]) return null;
        Seq<Slot> zone = [new(Zone, reading.NameOf(reading.Def(epilogue.Zone).Country))];
        string greeting = letter.Greeting is { } common ? OfLetter(GreetingsKey(voice.Gender), common) : hello;
        return new(greeting, Fill(reading, life, zone), letter.Memories.Select(memory => Fill(reading, OfLetter(MemoryKey(voice.Gender, memory.Of), memory.Version), memory.With)).ToSeq(), goodbye);

        string OfLetter(string key, int number) => _words.Find<string[]>($"{Letters}/{voice.Archetype}", key)?[number] ?? $"[{key}]";
    }

    /// <summary>What begins a sentence gets a capital: "The Sunken Temple was our first Nightmare quest."</summary>
    private string Fill(Reading reading, string text, Seq<Slot> with) => Hole().Replace(text, hole =>
    {
        if (with.FirstOrDefault(slot => slot.Name == hole.Groups["name"].Value) is not { } slot) return hole.Value;
        string says = teller.Says(reading, slot.Said);
        return hole.Index == 0 || hole.Groups["end"].Success ? $"{hole.Groups["end"].Value}{char.ToUpperInvariant(says[0])}{says[1..]}" : says;
    });

    [GeneratedRegex(@"(?<end>[.!?…]['""]? )?\{(?<name>[a-z]+)\}")]
    private static partial Regex Hole();
}
