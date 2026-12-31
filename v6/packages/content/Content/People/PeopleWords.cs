using Misfits.Core;
using Misfits.Units;

namespace Misfits.Content;

/// <summary>A written line of somebody.</summary>
/// <param name="Expression">How it is said, and so which clip is heard. None: the moment has a clip of its own.</param>
public sealed record SpokenLine(string Says, Key<Noise>? Expression);

/// <summary>A life before the company.</summary>
/// <param name="Job">What the background is shown as.</param>
/// <param name="End">A merc: why they look for a company. A captive: how they were caught.</param>
public sealed record LifeStory(string Job, string Says, string End);

/// <summary>What the AI is told of somebody's looks to write about them or draw them again.</summary>
/// <param name="Poses">What they do in each of their pictures. None while they have no figures.</param>
public sealed record AboutLook(string Name, string Kit, string Face, string Body, string Clothes, string? Mark = null, IReadOnlyDictionary<string, string>? Poses = null);

/// <summary>The words of the people that are too many to hold open. Each is taken from the disk when it is asked for.</summary>
public sealed class PeopleWords(string contentFolder, string language)
{
    internal const string Lines = "units/lines", Stories = "units/stories", PairNames = "units/pair-names", CaptiveWords = "units/captive-words", AboutLooks = "units/looks";

    private readonly BigWords _words = new(contentFolder, language);
    private readonly BigWords _about = new(contentFolder, BigWords.About);

    /// <summary>What they could say now. {B} is the other person of the moment.</summary>
    /// <param name="does">The skill or style, at a moment with other lines for each.</param>
    public Seq<SpokenLine> LinesOf(Key<Archetype> archetype, Gender gender, Moment moment, string? does = null) => Spoken(FileOf(archetype), gender, moment, does);

    public Seq<SpokenLine> LinesOf(Key<Disposition> disposition, Gender gender, Moment moment, string? does = null) => Spoken(FileOf(disposition), gender, moment, does);

    /// <summary>The one line of a captive as they are uncovered.</summary>
    public SpokenLine? CaptiveSays(Key<Disposition> disposition, Gender gender, string does) =>
        _words.Find<Dictionary<string, string[]>>($"{CaptiveWords}/{disposition}", does)?.GetValueOrDefault(NameOf(gender)) is { } line ? ToLine(line) : null;

    /// <summary>The stories one is dealt from.</summary>
    public Seq<LifeStory> StoriesOf(Key<Background> background, Key<Archetype> archetype, Gender gender, bool isCaptive) =>
        (_words.Find<string[][]>($"{Stories}/{background}", StoryKey(archetype, gender, isCaptive)) ?? []).Select(story => new LifeStory(story[0], story[1], story[2])).ToSeq();

    /// <summary>What somebody of two archetypes is called: "Sweet gentle giant".</summary>
    public string? NameOf(Key<Archetype> first, Key<Archetype> second, Gender gender) =>
        _words.Find<Dictionary<string, string>>($"{PairNames}/{first}", second.Name)?.GetValueOrDefault(NameOf(gender));

    public AboutLook? About(Look look) => look.Key.Name.Split('/') is [var people, var name] ? _about.Find<AboutLook>($"{AboutLooks}/{people}", name) : null;

    internal static string FileOf(Key<Archetype> archetype) => $"{Lines}/{archetype}";
    internal static string FileOf(Key<Disposition> disposition) => $"{Lines}/thrall-{disposition}";
    internal static string NameOf(Gender gender) => gender == Gender.Man ? "man" : "woman";
    internal static string LineKey(Moment moment, string? does) => moment.By == LinesBy.Voice ? moment.Key.Name : $"{moment.Key}/{does}";
    internal static string StoryKey(Key<Archetype> archetype, Gender gender, bool isCaptive) => $"{archetype}/{(isCaptive ? "captive" : "merc")}/{NameOf(gender)}";
    internal static SpokenLine ToLine(string[] line) => new(line[0], line.Length > 1 ? new(line[1]) : null);

    private Seq<SpokenLine> Spoken(string file, Gender gender, Moment moment, string? does) =>
        (_words.Find<Dictionary<string, string[][]>>(file, LineKey(moment, does))?.GetValueOrDefault(NameOf(gender)) ?? []).Select(ToLine).ToSeq();
}
