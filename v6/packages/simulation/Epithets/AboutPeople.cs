using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

public enum Counted { Loans, Quests, QuestsInARow, ItemsOfChange }

/// <summary>They did it so often.</summary>
public sealed record DidOften(Role<Id<Unit>> Who, Counted What, int AtLeast) : Condition;

/// <summary>So long as a merc or thrall.</summary>
public sealed record ServedFor(Role<Id<Unit>> Who, int Weeks) : Condition;

/// <summary>No skill they came with had more stars.</summary>
public sealed record CameWithAtMost(Role<Id<Unit>> Who, Star Star) : Condition;

/// <summary>At least so many of their skills are of this level.</summary>
public sealed record SkillsAtLevel(Role<Id<Unit>> Who, int Level) : Condition
{
    public int AtLeast { get; init; } = 1;
    /// <summary>Only this one is asked for. None: any.</summary>
    public Key<Skill>? Skill { get; init; }
}

/// <summary>At least so many of their skills have these stars.</summary>
public sealed record SkillsWithStars(Role<Id<Unit>> Who, Star Star, int AtLeast) : Condition;

/// <summary>A skill is so many levels above what its stars allow.</summary>
public sealed record WentBeyondTalent(Role<Id<Unit>> Who, int Levels) : Condition;

/// <summary>Every skill is as high as its stars allow.</summary>
/// <param name="Top">One without such an end counts from this level.</param>
public sealed record LearnedAll(Role<Id<Unit>> Who, int Top) : Condition;

/// <summary>A skill is of this level, and not one of those with the most stars is.</summary>
public sealed record OutdidTalent(Role<Id<Unit>> Who, int Level) : Condition;

public sealed record HasEpithet(Role<Id<Unit>> Who, Key<Epithet> Epithet) : Condition;

public sealed record HasEpithets(Role<Id<Unit>> Who, int AtLeast) : Condition;

/// <summary>In the week that ended they struck down a foe for the first time.</summary>
public sealed record FirstKillJustNow(Role<Id<Unit>> Who) : Condition;

/// <summary>What can be asked of somebody at any time.</summary>
internal static class AboutPeople
{
    public static void Add(Registry to)
    {
        to.Condition<DidOften>((reading, asked, cast) => reading.DeedsOf(cast.Who(asked.Who)) is { } deeds && CountOf(deeds, asked.What) >= asked.AtLeast);
        to.Condition<ServedFor>((reading, asked, cast) => reading.WeeksServed(cast.Who(asked.Who)) >= asked.Weeks);
        to.Condition<CameWithAtMost>((reading, asked, cast) => reading.DeedsOf(cast.Who(asked.Who))?.BestStar <= asked.Star);
        to.Condition<SkillsAtLevel>((reading, asked, cast) => reading.SkillsOf(cast.Who(asked.Who)) is var skills
            && (asked.Skill is { } only ? skills.TryGetValue(only, out OwnSkill? one) && one.Level >= asked.Level : skills.Count(skill => skill.Value.Level >= asked.Level) >= asked.AtLeast));
        to.Condition<SkillsWithStars>((reading, asked, cast) => reading.SkillsOf(cast.Who(asked.Who)).Values.Count(skill => skill.Star >= asked.Star) >= asked.AtLeast);
        to.Condition<WentBeyondTalent>((reading, asked, cast) => reading.SkillsOf(cast.Who(asked.Who)).Values.Any(skill => reading.BeyondTalent(skill) >= asked.Levels));
        to.Condition<LearnedAll>((reading, asked, cast) => reading.SkillsOf(cast.Who(asked.Who)).Values.All(skill => skill.Level >= Math.Min(reading.CapOf(skill.Star), skill.Star == Star.Highest ? asked.Top : int.MaxValue)));
        to.Condition<OutdidTalent>((reading, asked, cast) =>
        {
            OwnSkill[] skills = [.. reading.SkillsOf(cast.Who(asked.Who)).Values];
            Star most = skills.Max(skill => skill.Star);
            return skills.Any(skill => skill.Star < most && skill.Level >= asked.Level) && skills.All(skill => skill.Star < most || skill.Level < asked.Level);
        });
        to.Condition<HasEpithet>((reading, asked, cast) => reading.OwnEpithetsOf(cast.Who(asked.Who)).Has(asked.Epithet));
        to.Condition<HasEpithets>((reading, asked, cast) => reading.EpithetsOf(cast.Who(asked.Who)).Count >= asked.AtLeast);
        to.Condition<FirstKillJustNow>((reading, asked, cast) => reading.DeedsOf(cast.Who(asked.Who))?.FirstKill == reading.Week() - 1);
    }

    /// <summary>How many levels a skill is above what its stars allow. Below it, less than nothing.</summary>
    internal static int BeyondTalent(this Reading reading, OwnSkill skill) => skill.Level - reading.CapOf(skill.Star);

    private static int CountOf(Deeds deeds, Counted what) => what switch
    {
        Counted.Loans => deeds.Loans,
        Counted.Quests => deeds.Quests,
        Counted.QuestsInARow => deeds.QuestsInARow,
        Counted.ItemsOfChange => deeds.ItemsOfChange,
        _ => throw new ArgumentOutOfRangeException(nameof(what)),
    };
}
