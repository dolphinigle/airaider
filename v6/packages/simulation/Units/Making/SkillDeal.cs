using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>Which skills somebody has, and with how many stars.</summary>
internal static class SkillDeal
{
    public static ImmutableSortedDictionary<Key<Skill>, Star> Throw(Reading reading, Dice dice, Seq<(Key<Skill> Skill, Star AtLeast)> promised)
    {
        UnitNumbers numbers = reading.The<UnitNumbers>();
        int most = numbers.StarredSkills.Keys.Last(), mostForFighting = numbers.CombatSkills.Keys.Last();
        Skill[] all = [.. reading.Defs<Skill>()];
        // Of one skill promised twice the higher counts, and never more are kept than somebody can have.
        List<(Skill Skill, Star AtLeast)> sure = [.. promised.OrderByDescending(one => one.AtLeast).DistinctBy(one => one.Skill).Select(one => (reading.Def(one.Skill), one.AtLeast))];
        sure = [.. sure.Where(one => IsForFighting(one.Skill)).Take(mostForFighting).Concat(sure.Where(one => !IsForFighting(one.Skill))).OrderByDescending(one => one.AtLeast).Take(most)];
        int sureForFighting = sure.Count(one => IsForFighting(one.Skill)), sureOthers = sure.Count - sureForFighting;

        int forFighting = Math.Max(sureForFighting, Math.Min(dice.Pick(numbers.CombatSkills), most - sureOthers));
        // At least one that isn't for fighting.
        int others = Math.Max(Math.Max(1, sureOthers), dice.Pick(numbers.StarredSkills) - forFighting);

        SortedDictionary<Key<Skill>, Star> has = [];
        foreach (Skill skill in all.Where(skill => skill.Group == SkillGroup.Common)) has[skill.Key] = Star.Lowest;
        foreach ((Skill skill, Star atLeast) in sure) has[skill.Key] = StarsOf(reading, dice, skill, atLeast);
        Deal(dice.Shuffle(all.Where(skill => IsForFighting(skill) && IsOpen(skill))).Take(forFighting - sureForFighting));
        Seq<Star> stars = Thrown(others - sureOthers);
        HandOut(dice, Fitting(dice.Shuffle(all.Where(skill => !IsForFighting(skill) && IsOpen(skill))), stars), stars, has);
        return has.ToImmutableSortedDictionary();

        bool IsOpen(Skill skill) => sure.All(one => one.Skill != skill);
        Seq<Star> Thrown(int howMany) => Enumerable.Range(0, howMany).Select(_ => Stars(numbers, dice, Star.Lowest)).ToSeq();
        void Deal(IEnumerable<Skill> skills) => HandOut(dice, skills.ToSeq(), Thrown(skills.Count()), has);
    }

    /// <summary>How many a skill gets: as thrown, from so many up and never fewer than anybody has in it.</summary>
    public static Star StarsOf(Reading reading, Dice dice, Skill skill, Star atLeast) => Stars(reading.The<UnitNumbers>(), dice, atLeast > skill.LeastStar ? atLeast : skill.LeastStar);

    private static bool IsForFighting(Skill skill) => skill.Group == SkillGroup.Combat;

    private static Star Stars(UnitNumbers numbers, Dice dice, Star atLeast) => dice.Pick([.. numbers.Stars.Where(one => one.Key >= atLeast)], one => one.Value).Key;

    /// <summary>The first is any. After it a skill that needs many stars comes only while enough of them were thrown.</summary>
    private static Seq<Skill> Fitting(Seq<Skill> mixed, Seq<Star> stars)
    {
        List<Skill> taken = [];
        foreach (Skill skill in mixed)
        {
            if (taken.Count == stars.Count) break;
            if (taken.Count == 0 || Star.All.Where(star => star <= skill.LeastStar).All(star => taken.Count(one => one.LeastStar >= star) < stars.Count(one => one >= star))) taken.Add(skill);
        }
        return taken.ToSeq();
    }

    /// <summary>By chance, but where a skill would get too few it changes with one that can do with fewer. Is there none, it gets its least.</summary>
    private static void HandOut(Dice dice, Seq<Skill> skills, Seq<Star> stars, SortedDictionary<Key<Skill>, Star> has)
    {
        Star[] gets = [.. dice.Shuffle(stars)];
        for (int one = 0; one < skills.Count; one++)
        {
            if (gets[one] >= skills[one].LeastStar) continue;
            int other = Enumerable.Range(0, skills.Count).FirstOrDefault(at => gets[at] >= skills[one].LeastStar && gets[one] >= skills[at].LeastStar, -1);
            if (other >= 0) (gets[one], gets[other]) = (gets[other], gets[one]);
        }
        for (int one = 0; one < skills.Count; one++) has[skills[one].Key] = gets[one] > skills[one].LeastStar ? gets[one] : skills[one].LeastStar;
    }
}
