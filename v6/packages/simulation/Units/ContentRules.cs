using Misfits.Core;

namespace Misfits.Units;

/// <summary>What must be true of the rows about people, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<Trait>((reading, trait) => trait.Opposite is { } other && reading.Def(other).Opposite != trait.Key ? [$"its opposite {other} has another one."] : []);
        to.Check<Background>((_, background) => background.Suits.Count == 0 ? ["it suits no skill."] : []);
        to.Check<Body>((_, body) => body is { OfMan: null, OfWoman: null } ? ["nobody can have it."] : []);
        to.Check<Archetype>(OfArchetype);
        to.Check<Move>((_, move) => (move.Reach == Reach.FrontAndNext) != (move.HitOnNext > Share.None) ? ["\"hitOnNext\" is for a move that reaches front-and-next, and it needs it."] : []);
        to.Check<Style>((reading, style) => reading.Def(style.Class).Group != SkillGroup.Combat ? [$"{style.Class} is not for fighting."] : []);
    }

    private static IEnumerable<string> OfArchetype(Reading reading, Archetype archetype) =>
    [
        .. archetype.Genders.Count == 0 ? ["nobody can be it."] : Array.Empty<string>(),
        .. reading.Def(archetype.Disposition).OnlyWhenPicked ? [$"nobody comes with the disposition {archetype.Disposition}."] : Array.Empty<string>(),
        .. archetype.Traits.Where(archetype.Clashes.Contains).Select(trait => $"it wants {trait} and clashes with it."),
        .. archetype.Traits.Where(trait => reading.Def(trait).Opposite is { } other && archetype.Traits.Contains(other)).Select(trait => $"it wants {trait} and its opposite."),
    ];
}
