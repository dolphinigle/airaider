using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

public sealed record AttributeOdds(Key<AttributeKind> Attribute, Share Up, Share Down);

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
        MovingWeight[] weights = WeightsToMove(change.Now, who);
        Key<AttributeKind> up = dice.Pick(weights, one => one.Up).Attribute, down = dice.Pick(weights, one => one.Attribute == up ? 0 : one.Down).Attribute;
        Amount one = Amount.Of(1);
        change.Put(UnitState.Units, unit, who with { Attributes = who.Attributes.SetItem(up, who.Attributes[up] + one).SetItem(down, who.Attributes[down] - one) });
        change.Tell(new AttributeMoved(unit, up, down));
    }

    /// <summary>How likely each attribute is to go up, and how likely down.</summary>
    public static Seq<AttributeOdds> OddsToMove(this Reading reading, Id<Unit> unit)
    {
        MovingWeight[] weights = WeightsToMove(reading, reading.Unit(unit));
        int up = weights.Sum(one => one.Up), down = weights.Sum(one => one.Down);
        if (up == 0) return [];
        // Down comes after up, and is another one.
        return weights.Select(one => new AttributeOdds(one.Attribute, Part(one.Up, up),
            weights.Where(other => other.Attribute != one.Attribute && other.Up > 0).Aggregate(Share.None, (sum, other) => sum + Part(other.Up, up) * Part(one.Down, down - other.Down)))).ToSeq();

        static Share Part(int of, int all) => new(Rounding.Divide((Int128)of * Share.Whole, all));
    }

    /// <summary>Another move with other mods, at the star the main skill has now. The style stays.</summary>
    public static void DealAttack(this Change change, Dice dice, Id<Unit> unit)
    {
        change.Put(UnitState.Attacks, unit, Attacks.Another(change.Now, dice, change.Now.AttackOf(unit), change.Now.SkillsOf(unit)[change.Now.Unit(unit).MainSkill].Star));
        // What the AI called the old one goes with it. The player's own name stays: it is their attack still.
        change.DropFromAi(unit, text => text.Key == OwnText.Attack, lines: false);
        change.AskAttackWords(unit);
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

    private static MovingWeight[] WeightsToMove(Reading reading, Unit who)
    {
        ImmutableSortedDictionary<Amount, int> thrown = reading.The<UnitNumbers>().Attributes;
        Amount one = Amount.Of(1), least = thrown.Keys.First(), most = thrown.Keys.Last();
        // One goes up only where another can go down.
        return [.. who.Attributes.Select(own => new MovingWeight(own.Key,
            own.Value + one <= most && who.Attributes.Any(other => other.Key != own.Key && CanFall(other.Value)) ? Squared(most + one - own.Value) : 0,
            CanFall(own.Value) ? Squared(own.Value - least + one) : 0))];

        bool CanFall(Amount value) => value - one >= least;
    }

    private readonly record struct MovingWeight(Key<AttributeKind> Attribute, int Up, int Down);

    private static int Squared(Amount amount) => checked((int)(amount.Hundredths * amount.Hundredths));
}
