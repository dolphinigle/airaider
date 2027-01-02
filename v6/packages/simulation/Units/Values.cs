using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody is to the company. A merc, a captive and a thrall are here; the others are kept because something still leads to them.</summary>
public enum Standing
{
    /// <summary>Made already, and still to come: a find that waits unopened.</summary>
    Unmet,
    Merc,
    Captive,
    Thrall,
    Retired,
    Gone,
}

/// <summary>How somebody came to be here.</summary>
public enum Arrival { Start, Hired, Captured, BornHere, Retirement }

/// <summary>How somebody ceased to be here. Back to the pens: a thrall leaves the company, and stays as a captive.</summary>
public enum Departure { Dismissed, LetGo, Retired, Sold, HandedOver, Escaped, Hungry, Thirsty, TurnedAway, TiredOfWaiting, ContactCut, BackToPens }

/// <summary>A bonus for one unit alone.</summary>
public sealed record OneUnit(Id<Unit> Unit) : Whom;

/// <summary>All mercs, or all thralls.</summary>
public sealed record AllOf(Standing Standing) : Whom;

/// <summary>Somebody in a text, by whatever they are called when it is read. It holds also when they have left.</summary>
public sealed record Somebody(Id<Unit> Unit) : Said;

/// <summary>Whose lines somebody speaks: a merc those of their first archetype, a thrall those of how they bear it.</summary>
public sealed record Tongue(Key<Archetype>? Archetype, Key<Disposition>? Disposition);

public readonly record struct AttributeOf(Id<Unit> Unit, Key<AttributeKind> Attribute);

/// <summary>Who there is. A list, a count or a condition means those who are here; whoever wants the others asks for them by name.</summary>
public static class Residence
{
    private static readonly Derived<Standing, Seq<Id<Unit>>> WithStanding = new("who is here as", (reading, standing) =>
        reading.Here().Where(unit => reading.Unit(unit).Standing == standing).ToSeq());

    private static readonly Derived<TheGame, Seq<Id<Unit>>> Both = new("mercs and thralls", (reading, _) => reading.Mercs().Concat(reading.Thralls()).ToSeq());

    /// <summary>Anybody the game still knows, here or not.</summary>
    public static Unit Unit(this Reading reading, Id<Unit> unit) => reading.Row(UnitState.Units.Table, unit) ?? throw new InvalidOperationException($"There is no {unit}.");

    /// <summary>Everybody who is here, by number: mercs, captives and thralls.</summary>
    public static Seq<Id<Unit>> Here(this Reading reading) => reading.Of(UnitState.Residents.Part).All;

    public static Seq<Id<Unit>> Mercs(this Reading reading) => reading.Get(WithStanding, Standing.Merc);

    public static Seq<Id<Unit>> Captives(this Reading reading) => reading.Get(WithStanding, Standing.Captive);

    public static Seq<Id<Unit>> Thralls(this Reading reading) => reading.Get(WithStanding, Standing.Thrall);

    /// <summary>Who has work, needs and friends here: the mercs, then the thralls. Captives only wait.</summary>
    public static Seq<Id<Unit>> Company(this Reading reading) => reading.Get(Both);

    public static bool IsOfTheCompany(this Reading reading, Id<Unit> unit) => reading.Unit(unit).Standing is Standing.Merc or Standing.Thrall;

    /// <summary>Whoever isn't here can't be ordered about.</summary>
    public static Refusal? WhyNotHere(this Reading reading, Id<Unit> unit) => reading.IsHere(unit) ? null : Refusal.Because("units/not-here", ("who", new Somebody(unit)));

    /// <summary>The same for whoever is to leave: nobody leaves twice.</summary>
    public static Refusal? WhyNotLeave(this Reading reading, Id<Unit> unit) =>
        reading.WhyNotHere(unit) ?? (reading.LeavesBy(unit) is null ? null : Refusal.Because("units/leaves-already", ("who", new Somebody(unit))));

    public static bool IsHere(this Reading reading, Id<Unit> unit) => IsHere(reading.Unit(unit).Standing);

    internal static bool IsHere(Standing standing) => standing is Standing.Merc or Standing.Captive or Standing.Thrall;

    /// <summary>How they will leave at the end of the week, if they do.</summary>
    public static Departure? LeavesBy(this Reading reading, Id<Unit> unit) => reading.Row(UnitState.Leaving.Table, unit)?.By;

    /// <summary>Only the time they were here counts: not what they spent retired, and nothing after they left.</summary>
    public static int WeeksWithUs(this Reading reading, Id<Unit> unit) => reading.Unit(unit) is { Joined: { } joined } who ? (who.LeftIn ?? reading.Week()) - joined - who.WeeksAway : 0;

    public static bool IsNew(this Reading reading, Id<Unit> unit) => reading.WeeksWithUs(unit) < reading.The<UnitNumbers>().NewForWeeks;
}

/// <summary>What somebody is like and what they can do.</summary>
public static class Nature
{
    /// <summary>How common the player wants an orientation to be among those who come from now on.</summary>
    public static Key<Commonness> CommonnessOf(this Reading reading, Key<Trait> orientation) =>
        reading.Of(UnitState.Settings.Part).Orientations.TryGetValue(orientation, out Key<Commonness> wanted) ? wanted : reading.Defs<Commonness>().Single(one => one.IsDefault).Key;

    /// <summary>Whom the player wants to see in the game's own pictures: enemies, people in curios.</summary>
    public static Seq<Gender> ShownPeople(this Reading reading) => reading.Of(UnitState.Settings.Part).Shown;

    public static ImmutableSortedDictionary<Key<Skill>, OwnSkill> SkillsOf(this Reading reading, Id<Unit> unit) => reading.Row(UnitState.Skills.Table, unit) ?? throw new InvalidOperationException($"{unit} has no skills.");

    public static Attack AttackOf(this Reading reading, Id<Unit> unit) => reading.Row(UnitState.Attacks.Table, unit) ?? throw new InvalidOperationException($"{unit} has no attack.");

    /// <summary>What somebody of this gender is called by it: "Handsome", "Beautiful". Where a language has no word of its own for a woman, the one for all.</summary>
    public static Line NameFor<TDef>(this Reading reading, Key<TDef> key, Gender gender) where TDef : class, IRow<TDef> => gender == Gender.Woman ? reading.WordOf(key, "woman") : reading.NameOf(key);

    /// <summary>With what people and traits do to it, before wounds and relics.</summary>
    public static Sum<Amount> BornAttribute(this Reading reading, Id<Unit> unit, Key<AttributeKind> attribute) =>
        reading.Raise(UnitsModule.BornAttribute, new(unit, attribute), reading.Unit(unit).Attributes[attribute]);

    /// <summary>How they bear being a captive or thrall, or would.</summary>
    public static Key<Disposition> DispositionOf(this Reading reading, Id<Unit> unit) => reading.Unit(unit) is var who && who.Disposition is { } own ? own : reading.Def(who.Archetypes[0]).Disposition;

    /// <summary>As they speak today. What was said and is kept is kept with it, since both can change.</summary>
    public static Tongue TongueOf(this Reading reading, Id<Unit> unit) =>
        reading.Unit(unit) is { Standing: Standing.Thrall } ? new(Archetype: null, reading.DispositionOf(unit)) : new(reading.Unit(unit).Archetypes[0], Disposition: null);

    /// <summary>What every bonus of their people, traits, background and attack says. It is theirs wherever they are.</summary>
    internal static IEnumerable<Bonus> Brings(Reading reading, Stat stat, OneUnit one)
    {
        Unit who = reading.Unit(one.Unit);
        return
        [
            .. Of(reading.Def(who.People).Bonuses, who.People),
            .. who.Traits.SelectMany(trait => Of(reading.Def(trait).Bonuses, trait)),
            .. Of(reading.Def(who.Background).Bonuses, who.Background),
            .. reading.AttackOf(one.Unit).Passive is { } passive ? Of(reading.Def(passive).Bonuses, passive) : [],
        ];

        IEnumerable<Bonus> Of<T>(Seq<BonusRow> rows, Key<T> giver) where T : class, IRow<T> => rows.Raise(stat) ? reading.Give(stat, rows, reading.NameOf(giver), one, Cast.Nobody, Share.All) : [];
    }
}
