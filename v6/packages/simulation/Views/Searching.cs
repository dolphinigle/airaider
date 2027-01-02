using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>A building that looks for people: the Recruit building, the Captive Market.</summary>
/// <param name="Finds">What kind of people.</param>
/// <param name="Stars">How surely somebody comes with so many stars, by this week's work. Empty: nobody will come.</param>
/// <param name="WhyNobody">None: somebody will.</param>
/// <param name="Found">Whom it has found who still lie under their covers.</param>
/// <param name="ToFortune">So many wait for a word in Fortune, covered or not.</param>
public sealed record SearchView(Key<BuildingKind> Building, FindKind Finds, Seq<StarChance> Stars, Line? WhyNobody, NoticeView Notice, Seq<FindView> Found, int ToFortune);

/// <param name="Stars">Whole ones: half a star more counts with them.</param>
public sealed record StarChance(int Stars, Share Chance);

/// <summary>What the building asks for.</summary>
/// <param name="Skills">One at most is asked for.</param>
/// <param name="SkillSurely">How sure the skill is that is asked for.</param>
/// <param name="SkillNeeds">The upgrade that lets it ask for a skill. None: it can.</param>
/// <param name="Surely">How sure it is that somebody is of one of the peoples and genders asked for. None: it can't ask yet.</param>
/// <param name="PeopleNeeds">The upgrade that lets it ask for them. None: it can.</param>
public sealed record NoticeView(Wish Now, Seq<Named<Skill>> Skills, Share SkillSurely, Line? SkillNeeds, Seq<PeopleChoice> Peoples, Share? Surely, Line? PeopleNeeds)
{
    /// <summary>The same notice with this skill asked for, or no longer.</summary>
    public Wish Turned(Key<Skill> skill) => Now with { Skill = Now.Skill == skill ? null : skill };
    public Wish Turned(Key<People> people) => Now with { Peoples = Turned(Now.Peoples, people) };
    public Wish Turned(Gender gender) => Now with { Genders = Turned(Now.Genders, gender) };
    public Wish TurnedForAll() => Now with { ForAll = !Now.ForAll };

    private static Seq<T> Turned<T>(Seq<T> all, T one) => all.Contains(one) ? all.Where(other => !Equals(other, one)).ToSeq() : [.. all, one];
}

/// <param name="WhyNot">It can't ask for them: their blueprint is missing.</param>
public sealed record PeopleChoice(Key<People> People, Line Name, Line? WhyNot);

public static class SearchShown
{
    /// <summary>None: nobody looks for people there.</summary>
    internal static SearchView? SearchView(this Reading reading, Key<BuildingKind> building)
    {
        if (reading.LooksFor(building) is not { } kind) return null;
        Amount work = reading.TurnOf(building)?.Output ?? Amount.Zero;
        Line? whyNobody = work <= Amount.Zero ? Line.Of("fort-page/search/nobody-works") : kind == FindKind.Captive && reading.FreePens() == 0 ? Line.Of("fort-page/search/no-pen") : null;
        FortuneView fortune = reading.FortuneView();
        return new(building, kind, whyNobody is null ? InWholeStars(reading.StarsFor(work)) : [], whyNobody, NoticeOf(reading, building),
            fortune.Finds.Where(find => find.From.Kind == SourceKind.Building && find.From.Of == building.Name).ToSeq(), fortune.Finds.Count + fortune.Waiting);
    }

    private static NoticeView NoticeOf(Reading reading, Key<BuildingKind> building)
    {
        FindNumbers numbers = reading.The<FindNumbers>();
        Key<Strength>? surely = reading.SuretyOf(building);
        bool canAskForSkill = reading.Able<AsksForSkill>().Any(able => able.Building.Kind == building);
        return new(reading.WishOf(building),
            reading.Defs<Skill>().OrderBy(skill => skill.Group).ThenBy(skill => skill.Key).Select(skill => new Named<Skill>(skill.Key, reading.NameOf(skill.Key))).ToSeq(), reading.Def(numbers.AskedSkill).Chance, canAskForSkill ? null : Opens<AsksForSkill>(),
            reading.Defs<People>().Select(people => new PeopleChoice(people.Key, reading.NameOf(people.Key), surely is null ? null : reading.Refuse(new SetWish(building, Wish.None with { Peoples = [people.Key] }))?.Why)).ToSeq(), surely is { } sure ? reading.Def(sure).Chance : null, surely is null ? Opens<AsksForPeople>() : null);

        Line? Opens<T>() where T : Ability => reading.Defs<UpgradeKind>().Where(upgrade => upgrade.Building == building && upgrade.Can.OfType<T>().Any()).OrderBy(upgrade => upgrade.Tier).Select(upgrade => reading.NameOf(upgrade.Key)).FirstOrDefault();
    }

    /// <summary>What never comes is left out.</summary>
    private static Seq<StarChance> InWholeStars(Seq<(Star Star, Share Chance)> chances) => chances.GroupBy(one => one.Star.Whole)
        .Select(stars => new StarChance(stars.Key, stars.Aggregate(Share.None, (sum, one) => sum + one.Chance))).Where(one => one.Chance > Share.None).ToSeq();
}
