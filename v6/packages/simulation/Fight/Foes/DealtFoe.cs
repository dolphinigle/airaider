using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>A fight that is being laid out: against whom, how hard, for how many.</summary>
/// <param name="Squad">So many go.</param>
/// <param name="Number">The first fight of the quest is 1.</param>
/// <param name="Fights">In the whole quest.</param>
/// <param name="HasElite">One of them is an elite. The last fight has its own leader.</param>
/// <param name="Worth">The quest's own chance: a little more or less of everything, and the reward with it.</param>
public sealed record FightPlan(Key<EnemyKind> Kind, Key<Difficulty> Difficulty, int Level, int Squad, int Number, int Fights, bool HasElite, Share Worth)
{
    public bool IsLast => Number == Fights;
}

/// <summary>Who a foe is, before anybody knows how strong it is.</summary>
/// <param name="Chance">Its own share is so much of what it would be.</param>
internal sealed record DealtFoe(FoeClass Class, Rank Rank, Move Move, Seq<Mod> Mods, Seq<StarredMod> Starred, Share Chance);
