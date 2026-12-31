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

    /// <summary>XP in one skill. At each level it fills, it counts as it does there: less than its stars carry easily, more far below.</summary>
    public static void GiveXp(this Change change, Id<Unit> unit, Key<Skill> skill, Amount xp, Teacher from)
    {
        Reading now = change.Now;
        int carried = now.CarriedLevel(unit);
        if (now.SkillsOf(unit).GetValueOrDefault(skill) is not { } was) Told(Amount.Zero, Unlearned.NoSuchSkill);
        else if (!now.CanLearn(unit)) Told(Amount.Zero, Unlearned.Resting);
        else if (was.Level > carried) Told(Amount.Zero, Unlearned.AboveCarried);
        else
        {
            (OwnSkill risen, Amount counted) = Filled(now, was, xp, carried, from is Teacher.Work or Teacher.Quest);
            Told(counted, risen.Level == carried && risen.Xp == now.XpToRise(carried) ? Unlearned.Full : Unlearned.None);
            change.PutSkill(unit, skill, risen);
        }

        void Told(Amount counted, Unlearned why) => change.Tell(new XpGained(unit, skill, counted, from, why));
    }

    /// <summary>What Morale or Terror carries now and after this week. Whoever waited for it rises.</summary>
    public static void SetCarried(this Change change, Id<Unit> unit, int now, int next)
    {
        change.Put(UnitState.Carried, unit, new(now, next));
        if (!change.Now.CanLearn(unit)) return;
        foreach ((Key<Skill> skill, OwnSkill own) in change.Now.SkillsOf(unit))
            if (own.Level < now && own.Xp >= change.Now.XpToRise(own.Level)) change.PutSkill(unit, skill, new(own.Star, own.Level + 1, own.Xp - change.Now.XpToRise(own.Level)));
    }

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

    private static (OwnSkill Risen, Amount Counted) Filled(Reading reading, OwnSkill skill, Amount xp, int carried, bool isFromUse)
    {
        Amount counted = Amount.Zero;
        while (xp > Amount.Zero)
        {
            Share rate = reading.RateAt(skill.Star, skill.Level, carried, isFromUse);
            Amount open = reading.XpToRise(skill.Level) - skill.Xp, counts = xp * rate;
            bool isFull = counts >= open;
            counted += isFull ? open : counts;
            if (!isFull) return (skill with { Xp = skill.Xp + counts }, counted);
            // At what is carried the bar fills once and waits.
            if (skill.Level == carried) return (skill with { Xp = skill.Xp + open }, counted);
            xp -= open / rate;
            skill = new(skill.Star, skill.Level + 1, Amount.Zero);
        }
        return (skill, counted);
    }
}
