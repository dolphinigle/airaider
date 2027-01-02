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
    internal const string Lines = "units/lines", Stories = "units/stories", PairNames = "units/pair-names", CaptiveWords = "units/captive-words", AboutLooks = "units/looks", AttackWords = "units/attack-words", BeforeAttacks = AttackWords + "/before";
    /// <summary>In a line: the other person of the moment.</summary>
    internal const string TheOther = "{B}";

    private readonly BigWords _words = new(contentFolder, language);
    private readonly BigWords _about = new(contentFolder, BigWords.About);

    /// <summary>What everybody who speaks like this could say now. {B} is the other person of the moment.</summary>
    /// <param name="does">The skill or style, at a moment with other lines for each.</param>
    public Seq<SpokenLine> LinesOf(Tongue tongue, Gender gender, Moment moment, string? does = null) =>
        KeysOf(moment, does).SelectMany(key => _words.Find<Dictionary<string, string[][]>>(FileOf(tongue), key)?.GetValueOrDefault(NameOf(gender)) ?? []).Select(ToLine).ToSeq();

    /// <summary>What was said, and how it sounds.</summary>
    public SpokenLine? SaidIn(Reading reading, Remark remark) => SaidFor(reading, remark)();

    /// <summary>The same in two steps: what is asked of the game now, and the lines, which lie on the disk, whenever one likes and on any thread.</summary>
    public Func<SpokenLine?> SaidFor(Reading reading, Remark remark)
    {
        if (remark.Says is { } says) return () => new(says, remark.Sounds);
        Gender gender = reading.Unit(remark.By).Gender;
        Moment moment = reading.Def(remark.Moment);
        string? about = remark.About is { } other ? reading.Unit(other).Name.Given : null;
        return () =>
        {
            Seq<SpokenLine> lines = LinesOf(remark.Tongue, gender, moment);
            if (lines.Count == 0) return null;
            SpokenLine line = lines[remark.Line % lines.Count];
            line = line with { Expression = moment.Clip ?? line.Expression };
            return about is null ? line : line with { Says = line.Says.Replace(TheOther, about, StringComparison.Ordinal) };
        };
    }

    /// <summary>The one line of a captive as they are uncovered.</summary>
    public SpokenLine? CaptiveSays(Key<Disposition> disposition, Gender gender, string does) =>
        _words.Find<Dictionary<string, string[]>>($"{CaptiveWords}/{disposition}", does)?.GetValueOrDefault(NameOf(gender)) is { } line ? ToLine(line) : null;

    /// <summary>The stories one is dealt from.</summary>
    public Seq<LifeStory> StoriesOf(Key<Background> background, Key<Archetype> archetype, Gender gender, bool isCaptive) =>
        (_words.Find<string[][]>($"{Stories}/{background}", StoryKey(archetype, gender, isCaptive)) ?? []).Select(story => new LifeStory(story[0], story[1], story[2])).ToSeq();

    /// <summary>What somebody of two archetypes is called: "Sweet gentle giant".</summary>
    public string? NameOf(Key<Archetype> first, Key<Archetype> second, Gender gender) =>
        _words.Find<Dictionary<string, string>>($"{PairNames}/{first}", second.Name)?.GetValueOrDefault(NameOf(gender));

    /// <summary>What somebody could say now: the player's own lines, or the AI's, before those of everybody like them.</summary>
    /// <param name="does">The skill or style, at a moment with other lines for each.</param>
    public Seq<SpokenLine> LinesOf(Reading reading, Id<Unit> unit, Moment moment, string? does = null) => LinesFor(reading, unit, moment, does)();

    /// <summary>The same in two steps: whose lines they are is read at once; what is returned takes them from the disk, and may do it beside the game.</summary>
    public Func<Seq<SpokenLine>> LinesFor(Reading reading, Id<Unit> unit, Moment moment, string? does = null)
    {
        if (reading.OwnWordsOf(unit).Lines.GetValueOrDefault(moment.Key) is { } own) return () => own.Says.Select(line => new SpokenLine(line, null)).ToSeq();
        Tongue tongue = reading.TongueOf(unit);
        Gender gender = reading.Unit(unit).Gender;
        return () => LinesOf(tongue, gender, moment, does);
    }

    /// <summary>The life of theirs that was dealt, with what their background is shown as. The end is empty where the player knows it.</summary>
    public LifeStory? StoryOf(Reading reading, Id<Unit> unit)
    {
        Unit who = reading.Unit(unit);
        Seq<LifeStory> stories = StoriesOf(who.Background, who.FirstArchetype, who.Gender, who.MadeAs == Standing.Captive);
        return stories.Count == 0 ? null : who.HasStoryEnd ? stories[who.Story] : stories[who.Story] with { End = "" };
    }

    /// <summary>Their life as it is told of them: as it was written for them alone, or the one that was dealt.</summary>
    public string LifeOf(Reading reading, Id<Unit> unit) => reading.OwnWordsOf(unit).Texts.GetValueOrDefault(OwnText.About)?.Says ?? StoryOf(reading, unit)?.Says ?? "";

    /// <summary>"Fearless Rank Breaker": a word for who does it or for one of its mods, and one for the move in this style. Whoever is no fighter has no name for it.</summary>
    public string? AttackNameOf(Reading reading, Id<Unit> unit)
    {
        Attack attack = reading.AttackOf(unit);
        if (reading.OwnWordsOf(unit).Texts.GetValueOrDefault(OwnText.Attack) is { } own) return own.Says;
        if (attack.Style is not { } style || _words.Find<string[]>($"{AttackWords}/{style}", attack.Move.Name) is not { } names) return null;
        (int left, string name) = Picked(attack.Naming, names);
        string[] sources =
        [
            .. attack.Mods.Where(mod => !reading.Def(mod).BringsElement).Select(mod => BeforeKey("mods", mod)),
            .. attack.Passive is { } passive ? [BeforeKey("passives", passive)] : Array.Empty<string>(),
            .. reading.Unit(unit).Traits.Where(trait => reading.Def(trait).Group == TraitGroup.Personality).Select(trait => BeforeKey("traits", trait)),
        ];
        if (sources.Length == 0) return name;
        (left, string source) = Picked(left, sources);
        // Never "Bone Bone Breaker".
        string[] fitting = [.. (_words.Find<string[]>(BeforeAttacks, source) ?? []).Where(word => !WordsIn(word).Intersect(WordsIn(name)).Any())];
        return fitting.Length == 0 ? name : $"{Picked(left, fitting).Picked} {name}";
    }

    public AboutLook? About(Look look) => look.Key.Name.Split('/') is [var people, var name] ? _about.Find<AboutLook>($"{AboutLooks}/{people}", name) : null;

    internal static string FileOf(Key<Archetype> archetype) => $"{Lines}/{archetype}";
    internal static string FileOf(Key<Disposition> disposition) => $"{Lines}/thrall-{disposition}";
    internal static string FileOf(Tongue tongue) => tongue.Disposition is { } disposition ? FileOf(disposition) : FileOf(tongue.Archetype!.Value);
    internal static string NameOf(Gender gender) => gender == Gender.Man ? "man" : "woman";
    /// <summary>The lines that fit whatever they can do lie under the moment's own name.</summary>
    internal static IEnumerable<string> KeysOf(Moment moment, string? does) => moment.HasCommonLines ? [LineKey(moment, does), moment.Key.Name] : [LineKey(moment, does)];
    internal static string LineKey(Moment moment, string? does) => moment.By == LinesBy.Voice ? moment.Key.Name : $"{moment.Key}/{does}";
    internal static string StoryKey(Key<Archetype> archetype, Gender gender, bool isCaptive) => $"{archetype}/{(isCaptive ? "captive" : "merc")}/{NameOf(gender)}";
    internal static SpokenLine ToLine(string[] line) => new(line[0], line.Length > 1 ? new(line[1]) : null);

    internal static string BeforeKey<TDef>(string kind, Key<TDef> key) => $"{kind}/{key}";

    /// <summary>One number picks several times, each time with what is left of it.</summary>
    private static (int Left, string Picked) Picked(int number, string[] from) => (number / from.Length, from[number % from.Length]);

    private static IEnumerable<string> WordsIn(string name) => name.ToLowerInvariant().Split(' ', '-');
}
