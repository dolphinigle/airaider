using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Finds;

/// <summary>Somebody who works here finds a recruit each week.</summary>
public sealed record FindsRecruits : Ability;

public sealed record FindsCaptives : Ability;

/// <summary>A notice that asks for one skill.</summary>
public sealed record AsksForSkill : Ability;

/// <summary>A notice that asks for peoples and genders.</summary>
/// <param name="Surely">How sure it is that somebody is of one of them.</param>
public sealed record AsksForPeople(Key<Strength> Surely) : Ability;

/// <summary>A skill or a people stands on a notice.</summary>
public sealed record WishIsSet(LeanWish About) : Condition;

public enum LeanWish { Skill, People }

/// <summary>The buildings that look for people, and what their notices ask for.</summary>
public static class Searching
{
    /// <summary>What it asks for now.</summary>
    public static Wish WishOf(this Reading reading, Key<BuildingKind> building) => reading.Row(FindState.Wishes.Table, building) ?? Wish.None;

    /// <summary>How sure what it asks about peoples and genders is: by its best notice. None: it can't ask.</summary>
    public static Key<Strength>? SuretyOf(this Reading reading, Key<BuildingKind> building) => reading.Able<AsksForPeople>().Where(able => able.Building.Kind == building)
        .Select(able => (Key<Strength>?)able.Ability.Surely).MaxBy(strength => reading.Def(strength!.Value).Chance);

    /// <summary>What kind of people it looks for. None: for nobody.</summary>
    public static FindKind? LooksFor(this Reading reading, Key<BuildingKind> building) => reading.Def(building).Can switch
    {
        var can when can.OfType<FindsRecruits>().Any() => FindKind.Recruit,
        var can when can.OfType<FindsCaptives>().Any() => FindKind.Captive,
        _ => null,
    };

    /// <summary>The building that looks for people of this kind.</summary>
    internal static Key<BuildingKind>? SearcherFor(this Reading reading, FindKind kind) => kind switch
    {
        FindKind.Recruit => reading.Able<FindsRecruits>().Select(able => (Key<BuildingKind>?)able.Building.Kind).FirstOrDefault(),
        FindKind.Captive => reading.Able<FindsCaptives>().Select(able => (Key<BuildingKind>?)able.Building.Kind).FirstOrDefault(),
        _ => null,
    };

    internal static void Add(Registry to)
    {
        to.Command<SetWish>(WhyNot, (change, set) => change.Put(FindState.Wishes, set.Building, set.Wish with { Peoples = set.Wish.Peoples.Distinct().Order().ToSeq(), Genders = set.Wish.Genders.Distinct().Order().ToSeq() }));
        to.Condition<WishIsSet>((reading, asked, _) => reading.Of(FindState.Wishes.Table).Values.Any(wish => asked.About == LeanWish.Skill ? wish.Skill is not null : wish.Peoples.Count > 0));
    }

    private static Refusal? WhyNot(Reading reading, SetWish set)
    {
        if (set.Wish.Skill is not null && !reading.Able<AsksForSkill>().Any(able => able.Building.Kind == set.Building)) return Refusal.Because("finds/asks-for-no-skill");
        return (set.Wish.Peoples.Count > 0 || set.Wish.Genders.Count > 0 || set.Wish.ForAll) && reading.SuretyOf(set.Building) is null ? Refusal.Because("finds/asks-for-no-people") : null;
    }

    /// <summary>From the work of the week before. At most one each, however many work there.</summary>
    internal static void NewcomersCome(Change change)
    {
        Come(FindKind.Recruit);
        if (change.Now.FreePens() > 0) Come(FindKind.Captive);

        void Come(FindKind kind)
        {
            if (change.Now.SearcherFor(kind) is not { } building || change.Now.LastWork(building) is not { } work || work.Output <= Amount.Zero) return;
            Star star = change.Now.StarOf(change.Dice("newcomer", change.Now.Week(), (int)kind), work.Output);
            change.AddCovered(new(kind, star), new(Line.Of("finds/from-building", ("building", change.Now.BuildingName(building))), WeWereThere: false) { Building = building, BroughtBy = work.Parts.Select(part => part.Unit).ToSeq() });
        }
    }
}
