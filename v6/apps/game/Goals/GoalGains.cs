using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>What a goal gives, as loot cards: shown from the start, and again when it is done (D-1103 point 4604).</summary>
internal static class GoalGains
{
    public static IEnumerable<Gain> Of(GoalView goal)
    {
        yield return new(GoalLook.Star, Line.Of("goals/character-points"), Colours.Gilt, Amount.Of(goal.Points), Star: null);
        if (goal.Wins is { } decoration) yield return new("decorations/" + decoration.Key, Line.Of("goals/decoration", ("decoration", decoration.Name)), Colours.Gilt, HowMuch: null, Star: null);
    }
}
