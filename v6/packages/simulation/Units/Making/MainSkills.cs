using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody is above all: the skill with the most stars; of several the one whose attribute is higher; of those, by dice.</summary>
internal static class MainSkills
{
    public static Key<Skill> Of(Reading reading, Dice dice, Inborn who)
    {
        Star best = who.Skills.Values.Max();
        Key<Skill>[] tied = [.. who.Skills.Where(skill => skill.Value == best).Select(skill => skill.Key)];
        Amount highest = tied.Max(skill => AsBorn(reading, who, reading.Def(skill).Attribute));
        return dice.Pick([.. tied.Where(skill => AsBorn(reading, who, reading.Def(skill).Attribute) == highest)]);
    }

    // What BornAttribute gives for a unit: here there is none yet.
    private static Amount AsBorn(Reading reading, Inborn who, Key<AttributeKind> attribute) => reading.Def(who.People).Bonuses
        .Concat(who.Traits.SelectMany(trait => reading.Def(trait).Bonuses))
        .Where(row => row.Stat == UnitsModule.BornAttribute.Name && row.Of == attribute.Name)
        .Aggregate(who.Attributes[attribute], (sum, row) => sum + new Amount(row.Plus));
}
