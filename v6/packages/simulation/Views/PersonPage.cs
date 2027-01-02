using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Needs;
using Misfits.NewGame;
using Misfits.Relations;
using Misfits.Retirement;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>Everything about one person, for their own page (concept-art.md, "A unit's own page"). What stands in lists of them is in <see cref="Who"/>.</summary>
/// <param name="Epithet">None: they have none.</param>
/// <param name="Character">What they are like in a word or two: their archetype, of a thrall or captive how they bear it.</param>
/// <param name="Since">When they came, were converted, enthralled or taken (4127). None: they aren't ours yet.</param>
/// <param name="Height">In centimetres.</param>
/// <param name="Spirits">None: a captive has neither Morale nor Terror, nor has who isn't ours yet.</param>
/// <param name="Attack">None: a captive doesn't fight for us.</param>
/// <param name="Wage">None: they get none.</param>
/// <param name="Skills">As in <see cref="PersonView.Skills"/>, each with how far it is.</param>
/// <param name="Deeds">What can be done with them, each with its reason where it can't.</param>
public sealed record PersonPageView(PersonView Who, Said? Epithet, Line Character, Line? Since, int Height, Line Body, SpiritsPageView? Spirits, AttackView? Attack, Amount? Hp, Amount? Wage, Seq<SkillLine> Skills, Seq<WoundLine> Wounds, Seq<PersonDeed> Deeds)
{
    /// <summary>The three of their clothes, #4b4fa8: their paper is printed in them.</summary>
    public Seq<string> Colours { get; init; } = [];
    /// <summary>How they fight. None: they are no fighter.</summary>
    public Key<Style>? Style { get; init; }
    /// <summary>The player's own person courts them (4001).</summary>
    public bool IsLoveInterest { get; init; }
    /// <summary>None: nobody made one of us of them lately.</summary>
    public RecoveringView? Recovers { get; init; }
}

/// <param name="Weeks">Left, with this one.</param>
/// <param name="WorkLost">Of what they would get done. What is lost of Morale or Terror stands among its reasons.</param>
public sealed record RecoveringView(int Weeks, Share WorkLost);

/// <summary>Morale or Terror with all that makes it.</summary>
/// <param name="Needed">For the level they have. Less: they work below it.</param>
/// <param name="Why">The most first, what takes away last.</param>
public sealed record SpiritsPageView(Amount Now, Amount Needed, Seq<SpiritsReason> Why);

/// <param name="Need">None: something that isn't a need, such as a trait or a mood.</param>
/// <param name="Is">What it is, where that has a popup: a need, a mood, a trait.</param>
public sealed record SpiritsReason(Line Why, Key<Need>? Need, Amount Points, Topic? Is);

/// <param name="Every">Seconds.</param>
public sealed record AttackView(Key<Skill> Class, Line Name, Amount Hit, Amount Every, Amount ASecond, Seq<Named<Mod>> Mods)
{
    public required Key<Move> Move { get; init; }
}

/// <param name="Cap">Its stars carry it no further. None: as far as it likes.</param>
public sealed record SkillLine(SkillView Skill, Share ToNext, int? Cap);

public sealed record WoundLine(Line Name, Star Star, Topic Is);

public enum DeedKind { Leaves, GoesFree, GoesToPens, Stays, Retires, Joins, IsCaptured, IsTurnedAway, IsAskedToWait, IsCourted, IsProposedTo, IsCourtedNoMore, TriesForAChild, TriesNoMore }

public sealed record PersonDeed(DeedKind Kind, Command Does, Line? WhyNot);

public static class PersonPageShown
{
    private const int MillisecondsInAHundredth = 10, MillisecondsInASecond = 1000;
    private static readonly Derived<Id<Unit>, PersonPageView> One = new("a person's page", View);

    /// <summary>They are one of the company, or a captive of it.</summary>
    public static bool HasPage(this Reading reading, Id<Unit> unit) => reading.Roster().Concat(reading.CaptiveList()).Any(one => one.Unit == unit);

    public static PersonPageView PersonPage(this Reading reading, Id<Unit> unit) => reading.Get(One, unit);

    private static PersonPageView View(Reading reading, Id<Unit> id)
    {
        Unit unit = reading.Unit(id);
        // Whoever isn't one of us yet is shown as what they will be.
        bool isOurs = unit.Standing != Standing.Unmet;
        Standing standing = isOurs ? unit.Standing : unit.MadeAs;
        bool isCaptive = standing == Standing.Captive, isRetired = standing == Standing.Retired;
        return new(reading.PersonView(id), reading.EpithetOf(id) is { } earned ? new OwnEpithet(id, earned.Epithet) : null,
            standing is Standing.Merc or Standing.Retired ? reading.NameOf(unit.Archetypes[0]) : reading.NameOf(reading.DispositionOf(id)), isOurs ? Since(reading, unit) : null, unit.Height, reading.NameFor(unit.Body, unit.Gender),
            isCaptive || isRetired || !isOurs ? null : Spirits(reading, unit), isCaptive ? null : Attack(reading, id), isCaptive ? null : reading.FighterOf(id).MaxHp, reading.WageOf(id) is var wage && wage > Amount.Zero ? wage : null,
            reading.PersonView(id).Skills.Select(skill => Learned(reading, id, skill)).ToSeq(), reading.WoundsOf(id).Select(wound => new WoundLine(Wounds.NameOf(wound), wound.Star, new Topic.OfInjury(wound.Kind, wound.Star, wound.Name))).ToSeq(), Deeds(reading, id))
        {
            Colours = reading.ColoursOf(id).Select(colour => colour.Code).ToSeq(),
            Style = reading.AttackOf(id).Style,
            IsLoveInterest = reading.Courtship().LoveInterest == id,
            Recovers = reading.RecoveryOf(id) is { } recovery ? new(recovery.Left, recovery.WorkLostNow) : null,
        };
    }

    private static SkillLine Learned(Reading reading, Id<Unit> unit, SkillView skill)
    {
        OwnSkill own = reading.SkillsOf(unit)[skill.Skill];
        return new(skill, (own.Xp / reading.XpToRise(own.Level)).AsShare(), reading.CapOf(own.Star) is var cap && cap == int.MaxValue ? null : cap);
    }

    private static Line Since(Reading reading, Unit unit)
    {
        // Whoever was something else before has become it; whoever came as it has joined.
        bool hasChanged = unit.Joined != unit.StandingSince;
        string what = unit.Standing switch { Standing.Captive => "people/since/captive", Standing.Thrall => "people/since/thrall", _ when hasChanged => "people/since/converted", _ => "people/since/joined" };
        return Line.Of(what, ("date", reading.ShortDateOf(unit.StandingSince ?? unit.Joined ?? reading.Week())));
    }

    private static SpiritsPageView Spirits(Reading reading, Unit unit)
    {
        (Amount points, Seq<Entry> why) = reading.SpiritsNow(unit.Id);
        HashSet<Entry> ofNeeds = [];
        List<SpiritsReason> reasons = [];
        foreach (NeedMet met in reading.NeedsMet(unit.Id))
        {
            ofNeeds.UnionWith(met.Points);
            Amount all = met.Points.Aggregate(Amount.Zero, (sum, entry) => sum + entry.Amount);
            if (all != Amount.Zero) reasons.Add(new(reading.NameOf(met.Need), met.Need, all, new Topic.OfNeed(met.Need)));
        }
        reasons.AddRange(why.Where(entry => !ofNeeds.Contains(entry)).Select(entry => new SpiritsReason(entry.Why, null, entry.Amount, IsOf(entry.Why))));
        return new(points, reading.NeededFor(unit.Standing, reading.LevelOf(unit.Id)), reasons.OrderByDescending(reason => reason.Points).ToSeq());

        // A reason says only its words: whose name it is, that is what it is.
        Topic? IsOf(Line said) => reading.Defs<MoodKind>().Where(mood => reading.NameOf(mood.Key) == said).Select(mood => (Topic)new Topic.OfMood(mood.Key, unit.Id))
            .Concat(unit.Traits.Where(trait => reading.NameOf(trait) == said).Select(trait => new Topic.OfMark(reading.TraitMark(trait).Kind, trait.Name, unit.Gender))).FirstOrDefault();
    }

    private static AttackView Attack(Reading reading, Id<Unit> id)
    {
        Fighter fighter = reading.FighterOf(id);
        Amount every = new(fighter.Cooldown.Milliseconds / MillisecondsInAHundredth);
        return new(fighter.Class, reading.NameOf(fighter.Move), fighter.Hit, every, new(Rounding.Divide((Int128)fighter.Hit.Hundredths * MillisecondsInASecond, fighter.Cooldown.Milliseconds)), fighter.Mods.Select(mod => new Named<Mod>(mod, reading.NameOf(mod))).ToSeq()) { Move = fighter.Move };
    }

    // Retiring takes the place of dismissing as soon as it can be done; until then its reason would only be in the way.
    private static Seq<PersonDeed> Deeds(Reading reading, Id<Unit> id)
    {
        PersonDeed[] all = [.. reading.Choices(id).Select(choice => choice.Command switch
        {
            Retire => new PersonDeed(DeedKind.Retires, choice.Command, choice.Refused?.Why),
            Dismiss => new PersonDeed(DeedKind.Leaves, choice.Command, choice.Refused?.Why),
            SendToPens => new PersonDeed(DeedKind.GoesToPens, choice.Command, choice.Refused?.Why),
            LetGo => new PersonDeed(DeedKind.GoesFree, choice.Command, choice.Refused?.Why),
            Stay => new PersonDeed(DeedKind.Stays, choice.Command, choice.Refused?.Why),
            Hire => new PersonDeed(DeedKind.Joins, choice.Command, choice.Refused?.Why),
            Capture => new PersonDeed(DeedKind.IsCaptured, choice.Command, choice.Refused?.Why),
            TurnAway => new PersonDeed(DeedKind.IsTurnedAway, choice.Command, choice.Refused?.Why),
            UndoTurnAway => new PersonDeed(DeedKind.IsAskedToWait, choice.Command, choice.Refused?.Why),
            _ => null,
        }).OfType<PersonDeed>()];
        Seq<PersonDeed> love = Love(reading, id);
        // Whoever was turned away is taken in only once they are asked to wait after all.
        if (all.Any(deed => deed.Kind == DeedKind.IsAskedToWait)) return all.Where(deed => deed.Kind == DeedKind.IsAskedToWait).ToSeq();
        bool canRetire = all.Any(deed => deed is { Kind: DeedKind.Retires, WhyNot: null });
        return love.Concat(all.Where(deed => deed.Kind != (canRetire ? DeedKind.Leaves : DeedKind.Retires))).ToSeq();
    }

    /// <summary>Of the player's own person and whom they court (Relations.md part 3). While they are married or have proposed, nobody else can be courted, and no page speaks of it.</summary>
    private static Seq<PersonDeed> Love(Reading reading, Id<Unit> id)
    {
        bool isFree = reading.Avatar() is { } you && reading.PartnerOf(you) is null && !reading.Courtship().HasProposed;
        return reading.Choices(id).Select(choice => choice.Command switch
        {
            ChooseLoveInterest when isFree && reading.MayCourt() => new PersonDeed(DeedKind.IsCourted, choice.Command, choice.Refused?.Why),
            Propose => new PersonDeed(DeedKind.IsProposedTo, choice.Command, choice.Refused?.Why),
            ForgetLoveInterest when isFree => new PersonDeed(DeedKind.IsCourtedNoMore, choice.Command, choice.Refused?.Why),
            TryForAChild tries when reading.PartnerOf(id) is not null => new PersonDeed(tries.Try ? DeedKind.TriesForAChild : DeedKind.TriesNoMore, choice.Command, choice.Refused?.Why),
            _ => null,
        }).OfType<PersonDeed>().ToSeq();
    }
}
