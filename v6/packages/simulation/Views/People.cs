using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Relics;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>One person as every list of people shows them, on a card or in a row (Views.md, "On every screen"). The same facts everywhere.</summary>
/// <param name="ToNext">How far their best skill is on the way to its next level.</param>
/// <param name="Marks">Everything that stands among their traits.</param>
/// <param name="Skills">The main one first, then the best.</param>
public sealed record PersonView(
    Id<Unit> Unit, Standing Standing, string Name, Key<People> People, Gender Gender, Key<Look> Look, Star Star, int Level, Share ToNext,
    Seq<MarkView> Marks, Seq<AttributeView> Attributes, Seq<SkillView> Skills)
{
    /// <summary>The building they have a job in, or a sickbed.</summary>
    public Key<BuildingKind>? Place { get; init; }
    /// <summary>The room they are shown in: where they work, else the Common Room; a captive in the Prison.</summary>
    public required SceneView Scene { get; init; }
    /// <summary>The week in which they became one of us: a captive, when they were won over or made a thrall. None: they aren't.</summary>
    public int? Joined { get; init; }
    public bool IsPatient { get; init; }
    public bool IsIdle { get; init; }
    /// <summary>The hammock beside their name (4154).</summary>
    public bool IsOnVacation { get; init; }
    public bool IsHurt { get; init; }
    public StampView? Stamp { get; init; }
    /// <summary>Weeks until they have recovered from being won over or made a thrall.</summary>
    public int? Recovers { get; init; }
    /// <summary>Morale or Terror. None: a captive has neither, nor has whoever isn't here.</summary>
    public Amount? Spirits { get; init; }
    public RelicView? Relic { get; init; }
    /// <summary>Only of a captive.</summary>
    public CaptiveView? Captive { get; init; }
    /// <summary>Only on the teaching screen.</summary>
    public LearnsView? Learns { get; init; }
}

/// <param name="Tier">What it looks like.</param>
public sealed record SceneView(Key<BuildingKind> Building, int Tier, Key<Season> Season);

public enum MarkKind { Background, Character, Body, Style }

/// <summary>Something they are: a background, a trait, a way to fight.</summary>
/// <param name="Key">Its name among those of its kind.</param>
public sealed record MarkView(MarkKind Kind, string Key, Line Name);

/// <param name="Born">Without wounds and relic.</param>
/// <param name="Now">With everything.</param>
public sealed record AttributeView(Key<AttributeKind> Attribute, Amount Born, Amount Now)
{
    public Amount Bonus => Now - Born;
}

/// <param name="Own">The level they have learned.</param>
/// <param name="Now">What it works at.</param>
/// <param name="IsAtCap">Its stars carry it no further easily.</param>
public sealed record SkillView(Key<Skill> Skill, int Own, Amount Now, Star Star, bool IsAtCap)
{
    public Amount Bonus => Now - Amount.Of(Own);
}

/// <summary>The red stamp over the face of somebody who isn't to be had (3713, 3715).</summary>
public enum StampKind { OnQuest, OnLoan, Away, Busy, Sold, Leaves, Retires, ToPens }

/// <param name="Weeks">Until they are back, with this one. None: nobody knows, or it is over with this week.</param>
public sealed record StampView(StampKind Kind, Line Why, int? Weeks);

public sealed record RelicView(Id<Relic> Relic, Key<RelicThing> Thing, Star Star);

/// <param name="Obedience">Of what they need to obey.</param>
/// <param name="Weeks">Until they obey. None while nobody works on it.</param>
/// <param name="Price">What the market pays for them once they obey.</param>
public sealed record CaptiveView(Share Obedience, bool IsTrained, int? Weeks, Amount Price, Mark Mark);

public static class PeopleShown
{
    private static readonly Key<BuildingKind> CommonRoom = new("common-room"), Prison = new("prison");
    private static readonly Derived<Id<Unit>, PersonView> One = new("a person in a list", View);
    private static readonly Derived<TheGame, Seq<PersonView>> OfCompany = new("the company in a list", (reading, _) => reading.Company().Select(reading.PersonView).ToSeq());
    private static readonly Derived<TheGame, Seq<PersonView>> OfCaptives = new("the captives in a list", (reading, _) => reading.NewestCaptives().Select(reading.PersonView).ToSeq());

    public static PersonView PersonView(this Reading reading, Id<Unit> unit) => reading.Get(One, unit);

    /// <summary>The Roster: mercs, then thralls.</summary>
    public static Seq<PersonView> Roster(this Reading reading) => reading.Get(OfCompany);

    /// <summary>The newest first (4127).</summary>
    public static Seq<PersonView> CaptiveList(this Reading reading) => reading.Get(OfCaptives);

    internal static MarkView TraitMark(this Reading reading, Key<Trait> trait) =>
        new(reading.Def(trait).Group is TraitGroup.Personality or TraitGroup.Mood ? MarkKind.Character : MarkKind.Body, trait.Name, reading.NameOf(trait));

    internal static FaceView Face(this Reading reading, Id<Unit> unit)
    {
        Unit who = reading.Unit(unit);
        return new(unit, who.Name.Given, who.Look, reading.StarOf(unit));
    }

    private static PersonView View(Reading reading, Id<Unit> id)
    {
        Unit unit = reading.Unit(id);
        // Whoever isn't one of us yet is shown as what they will be.
        bool isOurs = unit.Standing != Standing.Unmet, isCaptive = unit.Standing == Standing.Captive, isHere = unit.Standing is Standing.Merc or Standing.Thrall;
        OwnSkill best = reading.SkillsOf(id).Values.MaxBy(skill => (skill.Level, skill.Xp))!;
        Key<BuildingKind>? place = reading.SeatOf(id)?.Building;
        return new(id, isOurs ? unit.Standing : unit.MadeAs, unit.Name.Given, unit.People, unit.Gender, unit.Look, reading.StarOf(id), best.Level, (best.Xp / reading.XpToRise(best.Level)).AsShare(),
            Marks(reading, unit), Attributes(reading, id), Skills(reading, unit))
        {
            Place = place,
            Scene = Scene(reading, isCaptive || !isOurs && unit.MadeAs == Standing.Captive ? Prison : place ?? CommonRoom),
            Joined = isHere ? unit.StandingSince ?? unit.Joined : null,
            IsPatient = reading.IsPatient(id),
            IsIdle = reading.IsIdle(id),
            IsOnVacation = reading.IsOnVacation(id),
            IsHurt = reading.WoundsOf(id).Count > 0,
            Stamp = Stamp(reading, id),
            Recovers = reading.RecoveryOf(id)?.Left,
            Spirits = isHere ? reading.SpiritsNow(id).Points : null,
            Relic = reading.RelicOf(id) is { } relic ? new(relic.Id, relic.Thing, relic.Star) : null,
            Captive = isCaptive ? Captive(reading, id) : null,
        };
    }

    // Whatever isn't built yet looks as it will at first.
    private static SceneView Scene(Reading reading, Key<BuildingKind> building) => new(building, reading.Standing(building)?.Tier ?? 1, reading.SeasonOf(reading.Week()).Key);

    // The background first, then what they are like, then what they fight with.
    private static Seq<MarkView> Marks(Reading reading, Unit unit) =>
    [
        new(MarkKind.Background, unit.Background.Name, reading.NameOf(unit.Background)),
        .. unit.Traits.Select(reading.TraitMark),
        .. new[] { reading.AttackOf(unit.Id).Style, unit.OtherStyle }.OfType<Key<Style>>().Distinct().Select(style => new MarkView(MarkKind.Style, style.Name, reading.NameOf(style))),
    ];

    private static Seq<AttributeView> Attributes(Reading reading, Id<Unit> unit) => reading.Defs<AttributeKind>().OrderBy(attribute => attribute.Order)
        .Select(attribute => new AttributeView(attribute.Key, reading.BornAttribute(unit, attribute.Key).Total, reading.AttributeNow(unit, attribute.Key).Total)).ToSeq();

    private static Seq<SkillView> Skills(Reading reading, Unit unit) => reading.SkillsOf(unit.Id)
        .OrderBy(skill => skill.Key != unit.MainSkill).ThenByDescending(skill => skill.Value.Star).ThenByDescending(skill => skill.Value.Level)
        .Select(skill => new SkillView(skill.Key, skill.Value.Level, reading.WorkingLevel(unit.Id, skill.Key).Total, skill.Value.Star, reading.IsMastered(skill.Value))).ToSeq();

    private static StampView? Stamp(Reading reading, Id<Unit> unit)
    {
        if (reading.LeavesBy(unit) is { } leaves) return new(leaves switch { Departure.Sold => StampKind.Sold, Departure.Retired => StampKind.Retires, Departure.BackToPens => StampKind.ToPens, _ => StampKind.Leaves }, leaves == Departure.BackToPens ? Line.Of("people/to-pens-this-week") : Line.Of("people/leaves-this-week"), Weeks: null);
        if (reading.WaitingOf(unit) is { IsTurnedAway: true }) return new(StampKind.Leaves, Line.Of("people/leaves-this-week"), Weeks: null);
        if (reading.IsForSale(unit)) return new(StampKind.Sold, Line.Of("people/leaves-this-week"), Weeks: null);
        if (reading.DutyOf(unit) is not { IsAway: true } duty) return null;
        (StampKind kind, Line why) = duty.Kind switch
        {
            DutyKind.InLesson => (StampKind.Busy, Line.Of("people/in-lesson")),
            DutyKind.OnLoan => (StampKind.OnLoan, Line.Of("people/on-loan")),
            DutyKind.Escaped => (StampKind.Away, Line.Of("people/escaped")),
            _ => (StampKind.OnQuest, Line.Of("people/on-quest")),
        };
        return new(kind, why, duty.Until is { } until ? until - reading.Week() + 1 : null);
    }

    private static CaptiveView Captive(Reading reading, Id<Unit> unit) => new((reading.ObedienceOf(unit) / reading.ObedienceNeeded(unit)).AsShare(), reading.IsTrained(unit),
        reading.TrainingRow().FirstOrDefault(row => row.Captive == unit)?.Weeks, reading.PriceOf(unit), reading.MarkOf(unit));
}
