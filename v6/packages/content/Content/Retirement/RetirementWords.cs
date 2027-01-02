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

    /// <summary>None: they never retired, or their words are missing, which the check finds before a player does.</summary>
    public LetterText? LetterOf(Reading reading, Id<Unit> unit) => LetterFor(reading, unit)();

    /// <summary>Asks the game now who is named in it. What comes back reads, on whichever thread.</summary>
    public Func<LetterText?> LetterFor(Reading reading, Id<Unit> unit)
    {
        switch (reading.EpilogueOf(unit))
        {
            case { Letter: LetterFromAi letter }:
                LetterText known = new(letter.Greeting, letter.Life, letter.Memories, letter.Farewell);
                return () => known;
            case { Letter: WrittenLetter letter } epilogue: return PutTogether(reading, epilogue, letter);
            default: return () => null;
        }
    }

    internal static string LivesKey(Gender gender, Key<Skill> best, bool isMaster) => $"{PeopleWords.NameOf(gender)}/{best}/{(isMaster ? "high" : "low")}";
    internal static string GreetingsKey(Gender gender) => $"{PeopleWords.NameOf(gender)}/greetings";
    internal static string MemoryKey(Gender gender, Key<LetterMemory> memory) => $"{PeopleWords.NameOf(gender)}/memory/{memory}";

    private Func<LetterText?> PutTogether(Reading reading, Epilogue epilogue, WrittenLetter letter)
    {
        LetterVoice voice = reading.Def(letter.Voice);
        Dictionary<string, string> zone = Named([new(Zone, reading.NameOf(reading.Def(epilogue.Zone).Country))]);
        Dictionary<string, string>[] named = [.. letter.Memories.Select(memory => Named(memory.With))];
        return () => Read(voice, letter, zone, named);

        Dictionary<string, string> Named(Seq<Slot> with) => with.ToDictionary(slot => slot.Name, slot => teller.Says(reading, slot.Said));
    }

    /// <param name="named">What the texts of its memories name, in their order.</param>
    private LetterText? Read(LetterVoice voice, WrittenLetter letter, Dictionary<string, string> zone, Dictionary<string, string>[] named)
    {
        if (_words.Find<string[][]>($"{Lives}/{voice.Archetype}", LivesKey(voice.Gender, letter.Life.BestSkill, letter.Life.IsMaster))?[letter.Life.Number] is not [var hello, var life, var goodbye]) return null;
        string greeting = letter.Greeting is { } common ? OfLetter(GreetingsKey(voice.Gender), common) : hello;
        return new(greeting, Fill(life, zone), letter.Memories.Select((memory, at) => Fill(OfLetter(MemoryKey(voice.Gender, memory.Of), memory.Version), named[at])).ToSeq(), goodbye);

        string OfLetter(string key, int number) => _words.Find<string[]>($"{Letters}/{voice.Archetype}", key)?[number] ?? $"[{key}]";
    }

    /// <summary>What begins a sentence gets a capital: "The Sunken Temple was our first Nightmare quest."</summary>
    private static string Fill(string text, Dictionary<string, string> with) => Hole().Replace(text, hole =>
    {
        if (!with.TryGetValue(hole.Groups["name"].Value, out string? says)) return hole.Value;
        return hole.Index == 0 || hole.Groups["end"].Success ? $"{hole.Groups["end"].Value}{char.ToUpperInvariant(says[0])}{says[1..]}" : says;
    });

    [GeneratedRegex(@"(?<end>[.!?…]['""]? )?\{(?<name>[a-z]+)\}")]
    private static partial Regex Hole();
}
