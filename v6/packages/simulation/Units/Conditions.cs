using Misfits.Calendar;
using Misfits.Core;

namespace Misfits.Units;

public sealed record StandingIs(Role<Id<Unit>> Who, Standing Standing) : Condition;

public sealed record IsOfGender(Role<Id<Unit>> Who, Gender Gender) : Condition;

public sealed record IsOfPeople(Role<Id<Unit>> Who, Key<People> People) : Condition;

/// <summary>Of any kind: how they are built, what they are like, their mood, a mark.</summary>
public sealed record HasTrait(Role<Id<Unit>> Who, Key<Trait> Trait) : Condition;

/// <summary>What a stranger sees first: big, slender.</summary>
public sealed record HasBody(Role<Id<Unit>> Who, Key<Body> Body) : Condition;

/// <summary>What they really were, whatever it is shown as.</summary>
public sealed record HasBackground(Role<Id<Unit>> Who, Key<Background> Background) : Condition;

/// <summary>How a captive or thrall bears it. Nobody else has one.</summary>
public sealed record HasDisposition(Role<Id<Unit>> Who, Key<Disposition> Disposition) : Condition;

public sealed record HasSkill(Role<Id<Unit>> Who, Key<Skill> Skill) : Condition;

/// <summary>They fight with whatever is at hand, since their main skill isn't for fighting.</summary>
public sealed record IsNoFighter(Role<Id<Unit>> Who) : Condition;

/// <summary>Their best skill has so many.</summary>
public sealed record HasStars(Role<Id<Unit>> Who, Star AtLeast) : Condition;

/// <summary>One of their skills is as high as its stars carry it easily.</summary>
public sealed record HasMasteredSkill(Role<Id<Unit>> Who) : Condition;

public sealed record LevelAtLeast(Role<Id<Unit>> Who, int Level) : Condition;

/// <summary>In the week that just ended, or since.</summary>
public sealed record JustLevelledUp(Role<Id<Unit>> Who) : Condition;

/// <summary>They have a wound of at least so many stars.</summary>
public sealed record IsHurt(Role<Id<Unit>> Who) : Condition
{
    public Star AtLeast { get; init; } = Star.Lowest;
}

public sealed record IsNew(Role<Id<Unit>> Who) : Condition;

public sealed record HereForWeeks(Role<Id<Unit>> Who, int Weeks) : Condition;

/// <summary>No other merc is of their people.</summary>
public sealed record OnlyOneOfTheirPeople(Role<Id<Unit>> Who) : Condition;

/// <summary>Somebody lives here who fits. Nobody is named.</summary>
public sealed record PeopleHere : Condition
{
    public Standing? Standing { get; init; }
    public Key<People>? People { get; init; }
    public Key<Skill>? Skill { get; init; }
    /// <summary>Of this level or a higher one.</summary>
    public int Level { get; init; } = 1;
    public int AtLeast { get; init; } = 1;
}

/// <summary>As many thralls as mercs or more, and four at least.</summary>
public sealed record ThrallsAreMany : Condition;

/// <summary>What content can ask about people. Everybody named is here: whoever left is found by nothing.</summary>
internal static class Asking
{
    public static void Add(Registry to)
    {
        to.Roles<Id<Unit>>([UnitsModule.A, UnitsModule.B], reading => reading.Here());
        to.Condition<StandingIs>((reading, asked, cast) => reading.Unit(cast.Who(asked.Who)).Standing == asked.Standing);
        to.Condition<IsOfGender>((reading, asked, cast) => reading.Unit(cast.Who(asked.Who)).Gender == asked.Gender);
        to.Condition<IsOfPeople>((reading, asked, cast) => reading.Unit(cast.Who(asked.Who)).People == asked.People);
        to.Condition<HasTrait>((reading, asked, cast) => reading.Unit(cast.Who(asked.Who)).Traits.Contains(asked.Trait));
        to.Condition<HasBody>((reading, asked, cast) => reading.Unit(cast.Who(asked.Who)).Body == asked.Body);
        to.Condition<HasBackground>((reading, asked, cast) => reading.Unit(cast.Who(asked.Who)).Background == asked.Background);
        to.Condition<HasDisposition>((reading, asked, cast) => cast.Who(asked.Who) is var who && reading.Unit(who).Standing != Standing.Merc && reading.DispositionOf(who) == asked.Disposition);
        to.Condition<HasSkill>((reading, asked, cast) => reading.SkillsOf(cast.Who(asked.Who)).ContainsKey(asked.Skill));
        to.Condition<IsNoFighter>((reading, asked, cast) => reading.AttackOf(cast.Who(asked.Who)).IsImprovised);
        to.Condition<HasStars>((reading, asked, cast) => reading.StarOf(cast.Who(asked.Who)) >= asked.AtLeast);
        to.Condition<HasMasteredSkill>((reading, asked, cast) => reading.SkillsOf(cast.Who(asked.Who)).Values.Any(reading.IsMastered));
        to.Condition<LevelAtLeast>((reading, asked, cast) => reading.LevelOf(cast.Who(asked.Who)) >= asked.Level);
        to.Condition<JustLevelledUp>((reading, asked, cast) => reading.Unit(cast.Who(asked.Who)).LevelRoseIn >= reading.Week() - 1);
        to.Condition<IsHurt>((reading, asked, cast) => reading.WorstWoundOf(cast.Who(asked.Who))?.Star >= asked.AtLeast);
        to.Condition<IsNew>((reading, asked, cast) => reading.IsNew(cast.Who(asked.Who)));
        to.Condition<HereForWeeks>((reading, asked, cast) => reading.WeeksWithUs(cast.Who(asked.Who)) >= asked.Weeks);
        to.Condition<OnlyOneOfTheirPeople>((reading, asked, cast) => cast.Who(asked.Who) is var who && reading.Mercs().All(other => other == who || reading.Unit(other).People != reading.Unit(who).People));
        to.Condition<ThrallsAreMany>((reading, _, _) => reading.Thralls().Count is var thralls && thralls >= 4 && thralls >= reading.Mercs().Count);
        to.Condition<PeopleHere>((reading, asked, _) => reading.Here().Count(who => Fits(reading, asked, who)) >= asked.AtLeast);
    }

    private static bool Fits(Reading reading, PeopleHere asked, Id<Unit> unit) => reading.Unit(unit) is var who
        && (asked.Standing is null || asked.Standing == who.Standing)
        && (asked.People is null || asked.People == who.People)
        && reading.LevelOf(unit) >= asked.Level
        && (asked.Skill is not { } skill || reading.SkillsOf(unit).ContainsKey(skill));
}
