using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What rare things do to people: stars, skills, attributes and the attack change. Who may have it done, the owner of the things decides.</summary>
public static class Reshaping
{
    /// <summary>Half a star more, but never more than this. Level and XP stay.</summary>
    public static void RaiseStar(this Change change, Id<Unit> unit, Key<Skill> skill, Star atMost) => SetStar(change, unit, skill, star => star < atMost ? new(star.Halves + 1) : star);

    /// <summary>Half a star less, but never less than anybody has.</summary>
    public static void LowerStar(this Change change, Id<Unit> unit, Key<Skill> skill) => SetStar(change, unit, skill, star => star > change.Now.Def(skill).LeastStar ? new(star.Halves - 1) : star);

    /// <summary>A skill they lack, with stars as somebody new gets them. Whoever fights already gets its style too, to be seen.</summary>
    public static void AddSkill(this Change change, Dice dice, Id<Unit> unit, Key<Skill> skill, Star atLeast)
    {
        Unit who = change.Now.Unit(unit);
        ImmutableSortedDictionary<Key<Skill>, OwnSkill> skills = change.Now.SkillsOf(unit);
        Star star = SkillDeal.StarsOf(change.Now, dice, change.Now.Def(skill), atLeast);
        change.Put(UnitState.Skills, unit, skills.Add(skill, OwnSkill.New(star)));
        if (change.Now.Def(skill).Group == SkillGroup.Combat && !change.Now.AttackOf(unit).IsImprovised && who.OtherStyle is null)
            change.Put(UnitState.Units, unit, who with { OtherStyle = Attacks.StyleOf(change.Now, dice, skill, who.People, who.Background).Key });
        change.Tell(new SkillAdded(unit, skill, star));
    }

    /// <summary>It goes with its stars and its level. Never the main skill, so whoever fights keeps their attack; never what everybody has.</summary>
    public static void ForgetSkill(this Change change, Id<Unit> unit, Key<Skill> skill)
    {
        Unit who = change.Now.Unit(unit);
        if (!change.Now.CanForget(unit).Contains(skill)) throw new InvalidOperationException($"{unit} can't forget {skill}.");
        change.Put(UnitState.Skills, unit, change.Now.SkillsOf(unit).Remove(skill));
        if (who.OtherStyle is { } style && change.Now.Def(style).Class == skill) change.Put(UnitState.Units, unit, who with { OtherStyle = null });
        change.Tell(new SkillForgotten(unit, skill));
    }

    /// <summary>Every skill but the main one and those everybody has.</summary>
    public static Seq<Key<Skill>> CanForget(this Reading reading, Id<Unit> unit) =>
        reading.SkillsOf(unit).Keys.Where(skill => skill != reading.Unit(unit).MainSkill && reading.Def(skill).Group != SkillGroup.Common).ToSeq();

    /// <summary>One attribute a point up, more likely a low one; another down, more likely a high one. Nobody gets beyond what somebody can be born with.</summary>
    public static void MoveAttribute(this Change change, Dice dice, Id<Unit> unit)
    {
        Unit who = change.Now.Unit(unit);
        ImmutableSortedDictionary<Amount, int> thrown = change.Now.The<UnitNumbers>().Attributes;
        Amount one = Amount.Of(1), least = thrown.Keys.First(), most = thrown.Keys.Last();
        KeyValuePair<Key<AttributeKind>, Amount>[] low = [.. who.Attributes.Where(own => own.Value + one <= most)], high = [.. who.Attributes.Where(own => own.Value - one >= least)];
        if (low.Length == 0) return;
        Key<AttributeKind> up = dice.Pick(low, own => Squared(most + one - own.Value)).Key;
        high = [.. high.Where(own => own.Key != up)];
        if (high.Length == 0) return;
        Key<AttributeKind> down = dice.Pick(high, own => Squared(own.Value - least + one)).Key;
        change.Put(UnitState.Units, unit, who with { Attributes = who.Attributes.SetItem(up, who.Attributes[up] + one).SetItem(down, who.Attributes[down] - one) });
        change.Tell(new AttributeMoved(unit, up, down));
    }

    /// <summary>Another move with other mods, at the star the main skill has now. The style stays.</summary>
    public static void DealAttack(this Change change, Dice dice, Id<Unit> unit)
    {
        change.Put(UnitState.Attacks, unit, Attacks.Another(change.Now, dice, change.Now.AttackOf(unit), change.Now.SkillsOf(unit)[change.Now.Unit(unit).MainSkill].Star));
        change.Tell(new AttackDealt(unit));
    }

    private static void SetStar(Change change, Id<Unit> unit, Key<Skill> skill, Func<Star, Star> to)
    {
        OwnSkill was = change.Now.SkillsOf(unit)[skill];
        Star star = to(was.Star);
        if (star == was.Star) return;
        change.PutSkill(unit, skill, was with { Star = star });
        change.Tell(new StarChanged(unit, skill, was.Star, star));
    }

    private static int Squared(Amount amount) => checked((int)(amount.Hundredths * amount.Hundredths));
}
