using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>Where XP comes from.</summary>
public enum Teacher { Work, Quest, Lesson, Loan, Item, Event }

/// <summary>Why XP did not count, or not all of it.</summary>
public enum Unlearned
{
    None,
    /// <summary>They don't have the skill.</summary>
    NoSuchSkill,
    /// <summary>For now nothing is learned at all: a vacation.</summary>
    Resting,
    /// <summary>Morale or Terror carries less than the level they have.</summary>
    AboveCarried,
    /// <summary>All XP for the next level is there, and Morale or Terror doesn't carry it yet.</summary>
    Full,
}

/// <summary>XP and levels. A level comes when its XP is there and Morale or Terror carries it.</summary>
public static class Learning
{
    /// <summary>Nought: no XP counts, and nobody rises.</summary>
    public static bool CanLearn(this Reading reading, Id<Unit> unit) => reading.Raise(UnitsModule.Growth, unit, Share.All).Total > Share.None;

    /// <summary>XP in one skill. At each level it fills, it counts as it does there: less than its stars carry easily, more far below. Gives what counted.</summary>
    /// <param name="upTo">A level at which it stops, whatever is left of it: what a lesson is to reach.</param>
    public static Amount GiveXp(this Change change, Id<Unit> unit, Key<Skill> skill, Amount xp, Teacher from, int upTo = int.MaxValue)
    {
        Reading now = change.Now;
        int carried = now.CarriedLevel(unit);
        if (now.SkillsOf(unit).GetValueOrDefault(skill) is not { } was) return Told(Amount.Zero, Unlearned.NoSuchSkill);
        if (!now.CanLearn(unit)) return Told(Amount.Zero, Unlearned.Resting);
        if (was.Level > carried) return Told(Amount.Zero, Unlearned.AboveCarried);
        (OwnSkill risen, Amount counted) = Filled(now, was, xp, new(carried, upTo, from is Teacher.Work or Teacher.Quest));
        Told(counted, risen.Level == carried && risen.Xp == now.XpToRise(carried) ? Unlearned.Full : Unlearned.None);
        change.PutSkill(unit, skill, risen);
        return counted;

        Amount Told(Amount counts, Unlearned why)
        {
            change.Tell(new XpGained(unit, skill, counts, from, why));
            return counts;
        }
    }

    /// <summary>In how many weeks so much XP in each brings a skill to a level. Nothing: never, or in more than these.</summary>
    /// <param name="carried">What Morale or Terror is taken to carry all the while.</param>
    public static int? WeeksUntil(this Reading reading, OwnSkill skill, int level, Amount xpAWeek, int carried, int within)
    {
        for (int week = 1; week <= within; week++)
        {
            // The weeks before the one in which the bar fills all bring the same, so they are taken at once.
            Amount each = xpAWeek * reading.RateAt(skill.Star, skill.Level, carried, isFromUse: false), open = reading.XpToRise(skill.Level) - skill.Xp;
            if (each <= Amount.Zero) return null;
            long before = Math.Max(0, (open.Hundredths - 1) / each.Hundredths);
            week += (int)Math.Min(before, within);
            OwnSkill last = skill with { Xp = new(skill.Xp.Hundredths + before * each.Hundredths) }, after = Filled(reading, last, xpAWeek, new(carried, level, IsFromUse: false)).Risen;
            if (after.Level >= level) return week <= within ? week : null;
            if (after == last) return null;
            skill = after;
        }
        return null;
    }

    /// <summary>What Morale or Terror carries now and after this week. Whoever waited for it rises.</summary>
    public static void SetCarried(this Change change, Id<Unit> unit, int now, int next)
    {
        change.Put(UnitState.Carried, unit, new(now, next));
        if (!change.Now.CanLearn(unit)) return;
        foreach ((Key<Skill> skill, OwnSkill own) in change.Now.SkillsOf(unit))
            if (own.Level < now && own.Xp >= change.Now.XpToRise(own.Level)) change.PutSkill(unit, skill, new(own.Star, own.Level + 1, own.Xp - change.Now.XpToRise(own.Level)));
    }

    /// <summary>Nothing limits them any more: a captive has neither Morale nor Terror.</summary>
    public static void DropCarried(this Change change, Id<Unit> unit) => change.Drop(UnitState.Carried, unit);

    /// <summary>The one place where a skill changes, so whoever rises by it is told so.</summary>
    internal static void PutSkill(this Change change, Id<Unit> unit, Key<Skill> skill, OwnSkill own)
    {
        ImmutableSortedDictionary<Key<Skill>, OwnSkill> skills = change.Now.SkillsOf(unit);
        int level = change.Now.LevelOf(unit);
        change.Put(UnitState.Skills, unit, skills.SetItem(skill, own));
        if (skills.GetValueOrDefault(skill) is { } was && own.Level > was.Level) change.Tell(new SkillLevelRose(unit, skill, own.Level));
        if (own.Level <= level) return;
        change.Put(UnitState.Units, unit, change.Now.Unit(unit) with { LevelRoseIn = change.Now.Week() });
        change.Tell(new LevelRose(unit, own.Level));
    }

    private readonly record struct Bounds(int Carried, int UpTo, bool IsFromUse);

    private static (OwnSkill Risen, Amount Counted) Filled(Reading reading, OwnSkill skill, Amount xp, Bounds bounds)
    {
        Amount counted = Amount.Zero;
        while (xp > Amount.Zero && skill.Level < bounds.UpTo)
        {
            Share rate = reading.RateAt(skill.Star, skill.Level, bounds.Carried, bounds.IsFromUse);
            Amount open = reading.XpToRise(skill.Level) - skill.Xp, counts = xp * rate;
            bool isFull = counts >= open;
            counted += isFull ? open : counts;
            if (!isFull) return (skill with { Xp = skill.Xp + counts }, counted);
            // At what is carried the bar fills once and waits.
            if (skill.Level == bounds.Carried) return (skill with { Xp = skill.Xp + open }, counted);
            xp -= open / rate;
            skill = new(skill.Star, skill.Level + 1, Amount.Zero);
        }
        return (skill, counted);
    }
}
