using Misfits.Core;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>What must be true of enemies and mods, beyond their form.</summary>
internal static class ContentRules
{
    /// <summary>As many as a fight has at most.</summary>
    private const int Places = 3;

    public static void Add(Registry to)
    {
        to.Check<FoeClass>(OfClass);
        to.Check<EnemyKind>(OfKind);
        to.Check<Enemy>((reading, enemy) => reading.Def(enemy.Kind).Classes.ContainsKey(enemy.Class) ? [] : [$"{enemy.Kind} never bring a {enemy.Class}."]);
        to.Check<FoeMod>(OfMod);
        to.Check<Answers>((reading, answers) => reading.Def(answers.Mod).Group is FoeModGroup.Starred or FoeModGroup.Easier ? [$"nothing answers {answers.Mod}."] : []);
        to.Check<BossWord>((_, word) => word is { OnlyFor: not null, ForPeople: false } ? ["who is a man or a woman is a person: \"forPeople\"."] : []);
    }

    private static IEnumerable<string> OfClass(Reading reading, FoeClass one)
    {
        if (one.Places.Count != Places || one.Places.Any(place => place < 0) || one.Places.Max() == 0) yield return $"it needs {Places} places, and stands somewhere.";
        if (reading.Def(one.Class).Group != SkillGroup.Combat) yield return $"{one.Class} is not for fighting.";
        if (one.Moves.Count == 0) yield return "it has no move.";
        foreach (Key<Move> move in one.Hits.Keys.Where(move => !one.Moves.Contains(move))) yield return $"it has a hit for {move}, which it hasn't.";
    }

    private static IEnumerable<string> OfKind(Reading reading, EnemyKind kind)
    {
        if (kind.Resists is { } resists && resists == kind.WeakTo) yield return $"it is weak to {resists} and resists it.";
        if (kind.Classes.Values.Any(share => share <= Share.None)) yield return "who never comes is left out.";
        // A leader stands where its class stands best, so somebody has to be good at the front: a fight may have only one foe.
        if (!kind.Classes.Keys.Any(one => reading.Def(one).Places is { } places && places[0] == places.Max())) yield return "nobody of them can lead a fight alone.";
        ILookup<(Key<FoeClass>, Rank), Enemy> drawn = reading.Defs<Enemy>().Where(enemy => enemy.Kind == kind.Key).ToLookup(enemy => (enemy.Class, enemy.Rank));
        foreach (Key<FoeClass> one in kind.Classes.Keys)
            foreach (Rank rank in Enum.GetValues<Rank>())
                if (!drawn.Contains((one, rank))) yield return $"no {rank} {one} is drawn.";
    }

    private static IEnumerable<string> OfMod(Reading reading, FoeMod mod)
    {
        if (mod.Does.Count == 0) yield return "it does nothing.";
        if (mod.Group is FoeModGroup.Counter or FoeModGroup.Elite && !reading.Defs<BattleItem>().Any(item => item.Does.OfType<Answers>().Any(answers => answers.Mod == mod.Key))) yield return "no battle item answers it.";
    }
}
