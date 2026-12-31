using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What the player may change of somebody who is here and no captive. It costs nothing, holds at once, and changes no number but what height does.</summary>
public sealed record Rename(Id<Unit> Unit, FullName Name) : Command;

/// <summary>One or two; the first leads. Their voice and lines follow, but for what the player wrote; look and life story stay.</summary>
public sealed record SetArchetypes(Id<Unit> Unit, Seq<Key<Archetype>> Archetypes) : Command;

/// <summary>How a thrall bears it.</summary>
public sealed record SetDisposition(Id<Unit> Unit, Key<Disposition> Disposition) : Command;

public sealed record SetBody(Id<Unit> Unit, Key<Body> Body) : Command;

/// <param name="Height">In centimetres.</param>
public sealed record SetHeight(Id<Unit> Unit, int Height) : Command;

/// <param name="Voice">None: that of who they are.</param>
public sealed record SetVoice(Id<Unit> Unit, Key<Voice>? Voice) : Command;

/// <param name="Says">Empty: what the game has for them.</param>
public sealed record SetText(Id<Unit> Unit, Key<OwnText> Text, string Says) : Command;

/// <param name="Says">None: what the game has for them.</param>
public sealed record SetLines(Id<Unit> Unit, Key<Moment> Moment, Seq<string> Says) : Command;

/// <param name="Colours">The three of their clothes. None: those of their look.</param>
public sealed record SetColours(Id<Unit> Unit, Seq<NamedColour>? Colours) : Command;

/// <param name="Sounds">None: those of their look. What rattles along stays the look's.</param>
public sealed record SetAttackSounds(Id<Unit> Unit, AttackSounds? Sounds) : Command;

/// <param name="Sounds">None: those of their look.</param>
public sealed record SetWorkSounds(Id<Unit> Unit, WorkSounds? Sounds) : Command;

/// <param name="Sound">None: that of their look.</param>
public sealed record SetLeisureSound(Id<Unit> Unit, LeisureSound? Sound) : Command;

public static class Describing
{
    private const int MostArchetypes = 2;

    internal static void Add(Registry to)
    {
        Of<Rename>(to, change => change.Unit, (reading, set) => reading.WhyNotCalled(set.Name), (change, set) =>
        {
            Put(change, change.Now.Unit(set.Unit) with { Name = set.Name.Trimmed() });
            change.UseName(change.Now.Unit(set.Unit).Name);
        });
        Of<SetArchetypes>(to, change => change.Unit, WrongArchetypes, (change, set) =>
        {
            Put(change, change.Now.Unit(set.Unit) with { Archetypes = set.Archetypes });
            // A thrall speaks by how they bear it.
            if (change.Now.Unit(set.Unit).Standing == Standing.Merc) change.ForgetHowTheySpoke(set.Unit);
        });
        Of<SetDisposition>(to, change => change.Unit,
            (reading, set) => reading.Unit(set.Unit).Standing == Standing.Thrall ? null : Refusal.Because("units/no-thrall"),
            (change, set) =>
            {
                Put(change, change.Now.Unit(set.Unit) with { Disposition = set.Disposition });
                change.ForgetHowTheySpoke(set.Unit);
                change.AskThrallWords(set.Unit);
            });
        Of<SetBody>(to, change => change.Unit,
            (reading, set) => reading.Def(set.Body).Fits(reading.Unit(set.Unit).Gender) ? null : Refusal.Because("units/not-for-them"),
            (change, set) => Put(change, change.Now.Unit(set.Unit) with { Body = set.Body }));
        Of<SetHeight>(to, change => change.Unit, WrongHeight, ChangeHeight);
        Of<SetVoice>(to, change => change.Unit, (_, _) => null, (change, set) =>
        {
            Put(change, change.Now.Unit(set.Unit) with { Voice = set.Voice });
            change.SetAside(set.Unit, DrawnPart.Voice, isSetAside: true);
        });
        AddWords(to);
        AddSounds(to);
    }

    private static void AddWords(Registry to)
    {
        Of<SetText>(to, change => change.Unit,
            (reading, set) => reading.Def(set.Text) switch
            {
                { OnlyForYou: true } when !reading.Unit(set.Unit).IsAvatar => Refusal.Because("units/only-you"),
                { OnlyForFighters: true } when reading.AttackOf(set.Unit).IsImprovised => Refusal.Because("units/no-fighter"),
                { Longest: var longest } when set.Says.Trim().Length > longest => TooLong(longest),
                _ => null,
            },
            (change, set) => change.Write(set.Unit, set.Text, set.Says, Writer.Player));
        Of<SetColours>(to, change => change.Unit, WrongColours, (change, set) => change.Write(set.Unit, set.Colours, Writer.Player));
        Of<SetLines>(to, change => change.Unit, WrongLines, (change, set) => change.Write(set.Unit, set.Moment, set.Says, Writer.Player));
    }

    private static void AddSounds(Registry to)
    {
        Of<SetAttackSounds>(to, change => change.Unit, WrongAttack, (change, set) =>
            Pick(change, set.Unit, own => own with { Attack = set.Sounds is { } sounds ? sounds with { Along = change.Now.SoundsWithoutPicks(set.Unit).Attack.Along } : null }));
        Of<SetWorkSounds>(to, change => change.Unit,
            (reading, set) => Heard(reading, set.Sounds?.Work, FigurePart.Work) ?? Heard(reading, set.Sounds?.Beside, FigurePart.Beside),
            (change, set) => Pick(change, set.Unit, own => own with { Work = set.Sounds }));
        Of<SetLeisureSound>(to, change => change.Unit,
            (reading, set) => Heard(reading, set.Sound?.Sound, FigurePart.Beside),
            (change, set) => Pick(change, set.Unit, own => own with { Leisure = set.Sound }));
    }

    /// <summary>All of them are refused for whoever isn't here, and for a captive, who isn't one of us yet.</summary>
    internal static void Of<TCommand>(Registry to, Func<TCommand, Id<Unit>> whom, Func<Reading, TCommand, Refusal?> check, Action<Change, TCommand> run) where TCommand : Command => to.Command(
        (reading, command) => whom(command) is var unit && reading.WhyNotHere(unit) is { } gone ? gone
            : reading.Unit(unit).Standing == Standing.Captive ? Refusal.Because("units/still-captive", ("who", new Somebody(unit)))
            : check(reading, command),
        run);

    /// <summary>Why nobody can be called this. Spaces around it don't count.</summary>
    public static Refusal? WhyNotCalled(this Reading reading, FullName name) => name.Given.Trim().Length == 0 ? Refusal.Because("units/no-name")
        : name.Given.Trim().Length + name.Family.Trim().Length > reading.The<UnitNumbers>().LongestName ? TooLong(reading.The<UnitNumbers>().LongestName)
        : null;

    private static Refusal? WrongArchetypes(Reading reading, SetArchetypes set)
    {
        Unit who = reading.Unit(set.Unit);
        if (set.Archetypes.Count is 0 or > MostArchetypes || set.Archetypes.Distinct().Count() < set.Archetypes.Count) return Refusal.Because("units/one-or-two");
        return set.Archetypes.All(archetype => reading.Def(archetype).Fits(who.People, who.Gender)) ? null : Refusal.Because("units/not-for-them");
    }

    private static Refusal? WrongHeight(Reading reading, SetHeight set)
    {
        Unit who = reading.Unit(set.Unit);
        Heights heights = reading.HeightsOf(who.People, who.Gender);
        return set.Height >= heights.Lowest && set.Height <= heights.Highest ? null
            : Refusal.Because("units/no-such-height", ("from", Amount.Of(heights.Lowest)), ("to", Amount.Of(heights.Highest)));
    }

    private static Refusal? WrongColours(Reading reading, SetColours set) => set.Colours is not { } colours ? null
        : colours.Count != Look.ManyColours || colours.Any(colour => !Look.IsColour(colour.Code)) ? throw new ArgumentException($"There are {Look.ManyColours} colours, each written #4b4fa8.")
        : colours.Any(colour => colour.Name.Trim().Length == 0) ? Refusal.Because("units/no-colour")
        : colours.Any(colour => colour.Name.Trim().Length > reading.The<UnitNumbers>().LongestName) ? TooLong(reading.The<UnitNumbers>().LongestName)
        : null;

    private static Refusal? WrongLines(Reading reading, SetLines set)
    {
        UnitNumbers numbers = reading.The<UnitNumbers>();
        if (!reading.Def(set.Moment).Who.Contains(reading.Unit(set.Unit).Standing)) return Refusal.Because("units/never-said");
        if (set.Says.Count > numbers.MostLines) return Refusal.Because("units/too-many-lines", ("most", Amount.Of(numbers.MostLines)));
        return set.Says.Any(line => line.Trim().Length > numbers.LongestLine) ? TooLong(numbers.LongestLine) : null;
    }

    private static Refusal? WrongAttack(Reading reading, SetAttackSounds set) => set.Sounds is not { } sounds ? null
        : Heard(reading, sounds.Start, FigurePart.Start) ?? Heard(reading, sounds.Blow, FigurePart.Blow) ?? Heard(reading, sounds.Touches, FigurePart.Touches)
        ?? (sounds.Touches is not null && !reading.Def(sounds.Blow).HearsMaterial ? Refusal.Because("units/no-material-heard") : null);

    private static Refusal? Heard(Reading reading, Key<FigureSound>? sound, FigurePart part) => sound is { } heard && reading.Def(heard).Part != part ? Refusal.Because("units/no-sound-for-this") : null;

    internal static Refusal? WhyTooLong(string says, int most) => says.Trim().Length > most ? TooLong(most) : null;

    private static Refusal TooLong(int most) => Refusal.Because("units/too-long", ("most", Amount.Of(most)));

    private static void ChangeHeight(Change change, SetHeight set)
    {
        Unit who = change.Now.Unit(set.Unit);
        Key<Trait>? was = Making.HeightTrait(change.Now, who.People, who.Gender, who.Height), now = Making.HeightTrait(change.Now, who.People, who.Gender, set.Height);
        Put(change, Making.OfHeight(change.Now, who, set.Height));
        if (was != now) change.Tell(new TraitChanged(set.Unit, was, now));
    }

    private static void Pick(Change change, Id<Unit> unit, Func<OwnSounds, OwnSounds> set) => change.Hear(unit, heard => heard with { Picked = set(heard.Picked) });

    private static void Put(Change change, Unit who) => change.Put(UnitState.Units, who.Id, who);
}
