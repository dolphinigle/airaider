using Misfits.Core;

namespace Misfits.Units;

/// <summary>How far somebody is, and how far they can get.</summary>
public static class Levels
{
    /// <summary>The highest of their skills.</summary>
    public static int LevelOf(this Reading reading, Id<Unit> unit) => reading.SkillsOf(unit).Values.Max(skill => skill.Level);

    /// <summary>Of their best skill, which is the main one unless something raised another.</summary>
    public static Star StarOf(this Reading reading, Id<Unit> unit) => reading.SkillsOf(unit).Values.Max(skill => skill.Star);

    /// <summary>The level their Morale or Terror carries. A captive has neither, so nothing limits them.</summary>
    public static int CarriedLevel(this Reading reading, Id<Unit> unit) => reading.Row(UnitState.Carried.Table, unit)?.Now ?? int.MaxValue;

    /// <summary>What it will be after this week, once the week has begun to end.</summary>
    public static int CarriedNextWeek(this Reading reading, Id<Unit> unit) => reading.Row(UnitState.Carried.Table, unit)?.Next ?? int.MaxValue;

    /// <summary>What they work and fight at.</summary>
    public static int LevelNow(this Reading reading, Id<Unit> unit) => Math.Min(reading.LevelOf(unit), reading.CarriedLevel(unit));

    /// <summary>A skill with these stars rises easily up to this level.</summary>
    public static int CapOf(this Reading reading, Star star) => star == Star.Highest ? int.MaxValue : Numbers(reading).LevelsAtNoStar + Numbers(reading).LevelsPerHalfStar * star.Halves;

    /// <summary>It is as high as its stars carry it easily.</summary>
    public static bool IsMastered(this Reading reading, OwnSkill skill) => skill.Level >= reading.CapOf(skill.Star);

    /// <summary>All XP from this level to the next.</summary>
    public static Amount XpToRise(this Reading reading, int level)
    {
        GrowthNumbers numbers = Numbers(reading);
        long xp = numbers.XpToRise[Math.Min(level, numbers.XpToRise.Count) - 1];
        for (int harder = numbers.XpToRise.Count; harder < level; harder++) xp = checked(xp * numbers.HarderEachLevel);
        return Amount.Of(xp);
    }

    /// <summary>What a week of work teaches at this level.</summary>
    public static Amount XpOfAWeek(this Reading reading, int level)
    {
        Seq<Amount> weeks = Numbers(reading).WeeksToRise;
        int at = Math.Min(level, weeks.Count);
        return reading.XpToRise(at) / weeks[at - 1];
    }

    /// <summary>What is left of XP that comes at this level, or how many times it counts.</summary>
    internal static Share RateAt(this Reading reading, Star star, int level, int carried, bool isFromUse)
    {
        GrowthNumbers numbers = Numbers(reading);
        int cap = reading.CapOf(star);
        if (level >= cap) return numbers.PastStars[Math.Min(level - cap, numbers.PastStars.Count - 1)];
        return isFromUse && Math.Min(cap, carried) - level >= numbers.HeadroomFrom ? Share.All * numbers.HeadroomTimes : Share.All;
    }

    private static GrowthNumbers Numbers(Reading reading) => reading.The<GrowthNumbers>();
}
