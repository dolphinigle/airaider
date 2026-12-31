using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody was before, and who they are.</summary>
internal static class Characters
{
    /// <summary>It follows the skills and changes none of them. A few come from somewhere else altogether.</summary>
    public static Key<Background> Background(Reading reading, Dice dice, ImmutableSortedDictionary<Key<Skill>, Star> skills, Key<Skill> main, bool alwaysSuits)
    {
        BackgroundOdds odds = reading.The<UnitNumbers>().Background;
        Key<Skill>[] best = [.. skills.Where(skill => skill.Key != main && skill.Value > Star.Lowest && skills[main].Halves - skill.Value.Halves <= odds.HalfStars)
            .OrderByDescending(skill => skill.Value).Select(skill => skill.Key).Prepend(main).Take(odds.Skills)];
        bool suits = alwaysSuits || !dice.Chance(odds.SuitsNone);
        Background[] all = [.. reading.Defs<Background>().Where(background => HowMany(background) > 0 == suits)];
        return dice.Pick(all, background => HowMany(background) > 1 ? odds.SuitsTwo : 1).Key;

        int HowMany(Background background) => best.Count(background.Suits.Contains);
    }

    /// <summary>One that goes with two of their traits; is there none, one that goes with one. Never one that clashes with a trait of theirs.</summary>
    public static Key<Archetype> Archetype(Reading reading, Dice dice, Inborn who)
    {
        Archetype[] possible = [.. reading.Defs<Archetype>().Where(archetype => archetype.Fits(who.People, who.Gender) && !Clashes(archetype))];
        for (int traits = 2; traits > 0; traits--)
            if (possible.Where(archetype => archetype.Traits.Count(trait => who.Traits.Contains(trait)) >= traits).ToArray() is { Length: > 0 } fitting) return dice.Pick(fitting).Key;
        return dice.Pick(possible).Key;

        bool Clashes(Archetype archetype) => who.Traits.Any(trait => archetype.Clashes.Contains(trait) || reading.Def(trait).Opposite is { } other && archetype.Traits.Contains(other));
    }
}
