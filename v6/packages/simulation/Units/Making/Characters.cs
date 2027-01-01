using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody was before, and who they are.</summary>
internal static class Characters
{
    /// <summary>It follows the skills and changes none of them. A few come from somewhere else altogether.</summary>
    public static Key<Background> Background(Reading reading, Dice dice, ImmutableSortedDictionary<Key<Skill>, Star> skills, Key<Skill> main, bool alwaysSuits, Taste taste)
    {
        BackgroundOdds odds = reading.The<UnitNumbers>().Background;
        Seq<Key<Skill>> best = BestSkills(odds, skills, main);
        bool suits = alwaysSuits || !dice.Chance(odds.SuitsNone);
        Background[] all = [.. reading.Defs<Background>().Where(background => background.Suits.Any(best.Contains) == suits)];
        return dice.Pick(all, background => (best.Count(background.Suits.Contains) > 1 ? odds.SuitsTwo : 1) * taste.WeightOf(background.Key)).Key;
    }

    /// <summary>All that go with their best skills.</summary>
    public static IEnumerable<Background> Backgrounds(Reading reading, ImmutableSortedDictionary<Key<Skill>, Star> skills, Key<Skill> main)
    {
        Seq<Key<Skill>> best = BestSkills(reading.The<UnitNumbers>().Background, skills, main);
        return reading.Defs<Background>().Where(background => background.Suits.Any(best.Contains));
    }

    private static Seq<Key<Skill>> BestSkills(BackgroundOdds odds, ImmutableSortedDictionary<Key<Skill>, Star> skills, Key<Skill> main) =>
        skills.Where(skill => skill.Key != main && skill.Value > Star.Lowest && skills[main].Halves - skill.Value.Halves <= odds.HalfStars)
            .OrderByDescending(skill => skill.Value).Select(skill => skill.Key).Prepend(main).Take(odds.Skills).ToSeq();

    /// <summary>One that goes with two of their traits; is there none, one that goes with one. Never one that clashes with a trait of theirs.</summary>
    public static Key<Archetype> Archetype(Reading reading, Dice dice, Inborn who) => dice.Pick(Archetypes(reading, who, atLeast: 1)).Key;

    /// <summary>The same, of so many to choose from, as far as there are.</summary>
    public static Seq<Archetype> Archetypes(Reading reading, Inborn who, int atLeast)
    {
        Archetype[] possible = [.. reading.Defs<Archetype>().Where(archetype => archetype.Fits(who.People, who.Gender) && !Clashes(archetype))];
        for (int traits = 2; traits > 0; traits--)
            if (possible.Where(archetype => archetype.Traits.Count(trait => who.Traits.Contains(trait)) >= traits).ToSeq() is var fitting && fitting.Count >= atLeast) return fitting;
        return possible.ToSeq();

        bool Clashes(Archetype archetype) => who.Traits.Any(trait => archetype.Clashes.Contains(trait) || reading.Def(trait).Opposite is { } other && archetype.Traits.Contains(other));
    }
}
