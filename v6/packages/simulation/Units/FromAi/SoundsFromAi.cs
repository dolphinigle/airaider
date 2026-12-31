using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>
/// The sounds the AI gives to new poses, by their names. A name on no list is turned into the listed one it means, and one that means nothing
/// is silence, never a sound by chance: docs/design/sound.md, "Made while the game runs".
/// </summary>
internal static class SoundsFromAi
{
    private const string Start = "attack start", Blow = "attack blow", Touches = "attack touches", Along = "attack along", AttackLoud = "attack loud",
        Work = "work", WorkLoud = "work loud", Beside = "work beside", Leisure = "leisure";
    private const int LettersOfAName = 80, MostNamed = 9, MostAlong = 2;

    /// <summary>What an AI puts before a name that it thinks is on no list.</summary>
    private static readonly string[] Marks = ["new:", "other:"];

    private static readonly Index<(FigurePart Part, string Name), FigureSound> Called = new("figure sounds by name",
        reading => reading.Defs<FigureSound>(), sound => (sound.Part, sound.Called));

    private static readonly Index<(FigurePart Part, string Name), (string Name, FigureSound Sound)> AlsoCalled = new("figure sounds by other names",
        reading => reading.Defs<FigureSound>().SelectMany(sound => sound.AlsoCalled.Select(name => (name, sound))), one => (one.Sound.Part, one.Name));

    private static readonly Index<FigurePart, FigureSound> InPart = new("figure sounds by part", reading => reading.Defs<FigureSound>(), sound => sound.Part);

    public static IEnumerable<Field> Form(IEnumerable<Figure> figures) => figures.SelectMany(figure => figure switch
    {
        Figure.Attack => new[] { Name(Start), Name(Blow), Name(Touches), Field.Texts(Along, LettersOfAName, MostNamed), Name(AttackLoud) },
        Figure.Work => [Name(Work), Name(WorkLoud), Name(Beside)],
        _ => [Name(Leisure)],
    });

    /// <param name="answer">What stands in a field. None: it wasn't answered, which is another thing than silence.</param>
    /// <param name="areNew">Of new poses: what is missing is silent, and an attack is like others of its kind. Else what was there stays.</param>
    public static OwnSounds Read(Reading reading, Id<Unit> unit, Func<string, Seq<string>?> answer, IReadOnlyCollection<Figure> figures, bool areNew)
    {
        return new()
        {
            Attack = Wants(Figure.Attack, Start, Blow) ? OfAttack() : null,
            Work = Wants(Figure.Work, Work) ? OfWork() : null,
            Leisure = Wants(Figure.Leisure, Leisure) ? new(Heard(FigurePart.Beside, Leisure)) : null,
        };

        bool Wants(Figure figure, params string[] fields) => figures.Contains(figure) && (areNew || fields.Any(field => answer(field) is not null));

        string Said(string field) => answer(field) is [var name] ? name : "";

        Key<FigureSound>? Heard(FigurePart part, string field) => Named(reading, part, Said(field))?.Key;

        AttackSounds OfAttack()
        {
            Attack attack = reading.AttackOf(unit);
            Key<Skill>? fightsAs = attack.IsImprovised ? null : attack.Class;
            AttackSounds standIn = reading.Defs<StandInSounds>().Single(row => row.Class == fightsAs).Attack;
            return new(Heard(FigurePart.Start, Start) ?? standIn.Start, Heard(FigurePart.Blow, Blow) ?? standIn.Blow)
            {
                // Said to be nothing, it is light or force. A name nobody knows is something.
                Touches = Heard(FigurePart.Touches, Touches) ?? (Said(Touches).Trim().Length == 0 ? null : standIn.Touches),
                Along = (answer(Along) ?? []).Select(name => Named(reading, FigurePart.Along, name)?.Key).OfType<Key<FigureSound>>().Distinct().Take(MostAlong).ToSeq(),
                Loud = LoudnessOf(Said(AttackLoud)),
            };
        }

        WorkSounds OfWork()
        {
            Key<FigureSound>? work = Heard(FigurePart.Work, Work);
            return new(work, work is null ? Loudness.Normal : LoudnessOf(Said(WorkLoud)), Heard(FigurePart.Beside, Beside));
        }
    }

    private static Field Name(string field) => Field.AsItIs(field, LettersOfAName);

    private static Loudness LoudnessOf(string said) => Enum.TryParse(said, ignoreCase: true, out Loudness loud) && Enum.IsDefined(loud) ? loud : Loudness.Normal;

    /// <summary>The sound that is meant. None: silence, or nobody knows what.</summary>
    private static FigureSound? Named(Reading reading, FigurePart part, string said)
    {
        string name = said.Trim().ToLowerInvariant();
        foreach (string mark in Marks)
            if (name.StartsWith(mark, StringComparison.Ordinal)) name = name[mark.Length..].Trim();
        if (name.Length == 0) return null;
        FigureSound? sound = reading.At(Called, (part, name)).FirstOrDefault() ?? reading.At(AlsoCalled, (part, name)).Select(one => one.Sound).FirstOrDefault() ?? Nearest();
        return sound?.Sound is null ? null : sound;

        // Among many names a slip is only one if hardly anything differs.
        FigureSound? Nearest()
        {
            Share alike = Share.Percent(part is FigurePart.Work or FigurePart.Beside ? 95 : 88);
            return reading.At(InPart, part).Select(one => (Sound: one, Alike: Likeness.Of(one.Called, name))).Where(one => one.Alike >= alike).OrderByDescending(one => one.Alike).Select(one => one.Sound).FirstOrDefault();
        }
    }
}
