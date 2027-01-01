using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>The promises that hold for somebody.</summary>
/// <param name="Traits">In the order in which they are to be kept: of two opposites the first one.</param>
internal sealed record Promises(Key<People>? People, Gender? Gender, Seq<(Key<Skill> Skill, Star AtLeast)> Skills, Seq<Key<Trait>> Traits, Key<Background>? Background)
{
    /// <summary>A baby has nothing yet that only life brings, as a scar.</summary>
    public bool IsBaby { get; init; }

    public static Promises That(Reading reading, Dice dice, Seq<Lean> leans)
    {
        Seq<Lean> hold = leans.Where(lean => dice.Chance(reading.Def(lean.Strength).Chance)).ToSeq();
        return new(
            hold.OfType<PeopleLean>().FirstOrDefault()?.People,
            hold.OfType<GenderLean>().FirstOrDefault()?.Gender,
            hold.OfType<SkillLean>().Select(lean => (lean.Skill, lean.AtLeast)).ToSeq(),
            hold.OfType<TraitLean>().Select(lean => lean.Trait).ToSeq(),
            hold.OfType<BackgroundLean>().FirstOrDefault()?.Background);
    }
}

/// <summary>What somebody is born with: the promises first, and thrown what they leave open.</summary>
internal static class Birth
{
    private static readonly Amount Tenth = new(10);

    public static Inborn Throw(Reading reading, Dice dice, Promises promised, Taste taste) => new(
        promised.Gender ?? dice.Pick([Gender.Man, Gender.Woman]),
        promised.People ?? dice.Pick(reading.Defs<People>(), people => people.Weight).Key,
        reading.Defs<AttributeKind>().ToImmutableSortedDictionary(attribute => attribute.Key, _ => Attribute(reading, dice)),
        SkillDeal.Throw(reading, dice, promised.Skills),
        TraitDeal.Throw(reading, dice, promised, taste));

    private static Amount Attribute(Reading reading, Dice dice)
    {
        UnitNumbers numbers = reading.The<UnitNumbers>();
        Amount thrown = dice.Pick(numbers.Attributes) + Tenth * (dice.Below(numbers.TenthsLess + 1 + numbers.TenthsMore) - numbers.TenthsLess);
        (Amount least, Amount most) = (numbers.Attributes.Keys.First(), numbers.Attributes.Keys.Last());
        return thrown < least ? least : thrown > most ? most : thrown;
    }
}
