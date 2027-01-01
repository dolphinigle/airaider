using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What a parent can pass on.</summary>
/// <param name="Gender">Only counts when both have the same: then the child has it too.</param>
/// <param name="Attributes">As they were thrown, so that nothing of people, traits, wounds or relics counts twice.</param>
/// <param name="Skills">Those with stars.</param>
public sealed record Passes(
    Key<People> People,
    Gender Gender,
    ImmutableSortedDictionary<Key<AttributeKind>, Amount> Attributes,
    ImmutableSortedDictionary<Key<Skill>, Star> Skills,
    Seq<Key<Trait>> Traits,
    string Family,
    Key<NameList> NameList);

/// <summary>A child of two of ours. Which of them bore it, or whether anybody did, changes nothing here.</summary>
public static class Children
{
    private static readonly Seq<TraitGroup> PassedOn = [TraitGroup.Body, TraitGroup.Looks, TraitGroup.Mark, TraitGroup.Personality, TraitGroup.Mood];

    public static Passes WhatIsPassedOn(this Reading reading, Id<Unit> unit)
    {
        Unit who = reading.Unit(unit);
        return new(
            who.People,
            who.Gender,
            who.Attributes,
            reading.SkillsOf(unit).Where(skill => skill.Value.Star > Star.Lowest).ToImmutableSortedDictionary(skill => skill.Key, skill => skill.Value.Star),
            who.Traits.Where(trait => PassedOn.Contains(reading.Def(trait).Group) && !reading.Def(trait).IsNotInherited).ToSeq(),
            who.Name.Family,
            who.NameList);
    }

    /// <summary>Thrown at the birth, and kept until the child comes home.</summary>
    public static Ticket RollChild(this Change change, Dice dice, Passes one, Passes other)
    {
        Reading now = change.Now;
        Passes like = Either(one, other);
        Promises promised = new(
            like.People,
            one.Gender == other.Gender ? one.Gender : dice.Pick(now.Of(UnitState.Settings.Part).Shown),
            one.Skills.Concat(other.Skills).Where(_ => Coin()).Select(skill => (skill.Key, skill.Value)).ToSeq(),
            // Mixed, so that of two opposites either may be the first; what both parents have is thrown for twice.
            dice.Shuffle(one.Traits.Concat(other.Traits).Where(_ => Coin()).Distinct()),
            Background: null)
        { IsBaby = true };
        Inborn inborn = Birth.Throw(now, dice, promised, Taste.None) with
        {
            Attributes = one.Attributes.ToImmutableSortedDictionary(attribute => attribute.Key, attribute => Either(attribute.Value, other.Attributes[attribute.Key])),
        };
        (FullName name, Key<NameList> list) = change.DealName(dice, inborn.People, inborn.Gender, [like.NameList], Either(one, other).Family);
        return new(inborn, name, list);

        bool Coin() => dice.Below(2) == 0;
        T Either<T>(T a, T b) => Coin() ? a : b;
    }
}
