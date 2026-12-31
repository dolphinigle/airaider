using Misfits.Core;

namespace Misfits.Fight;

/// <summary>
/// The last fight of a quest at the edge: an ordinary squad, hurt by the fights before it, and as many equal foes, who fall together. All HP are
/// shares of one person's, front to back, and everybody does harm all the time instead of blow by blow.
/// </summary>
/// <param name="Squad">What each who still stands has left when the fight begins.</param>
/// <param name="Harm">What one foe has to do in the length of the fight, for both sides to fall at once.</param>
/// <param name="Lasts">How long it then really lasts, of the length for a squad that loses nobody.</param>
internal sealed record Edge(Seq<Unrounded> Squad, Unrounded Harm, Unrounded Lasts)
{
    public static readonly Derived<(int Squad, int Foes, int Fights), Edge> All = new("edges", (reading, of) => Of(reading.The<FoeNumbers>(), of.Squad, of.Foes, of.Fights));

    /// <summary>The HP of all, those further back counted once more for each who stands before them: they do harm for longer.</summary>
    public static Unrounded Weight(Seq<Unrounded> squad) => Unrounded.Sum(squad.Select((hp, place) => hp * Unrounded.Of(squad.Count - place)));

    private static Edge Of(FoeNumbers numbers, int squad, int foes, int fights)
    {
        Seq<Unrounded> left = AfterFights(numbers, squad, fights - 1);
        Unrounded harm = Unrounded.Of(2) * Weight(left) / Unrounded.Of(squad * (foes + 1));
        return new(left, harm, Length([.. left], [.. Enumerable.Repeat(Unrounded.Of(squad) / Unrounded.Of(foes), foes)], harm));
    }

    /// <summary>Each fight hurts from the front, and who still stands rests.</summary>
    private static Seq<Unrounded> AfterFights(FoeNumbers numbers, int squad, int fights)
    {
        List<Unrounded> left = [.. Enumerable.Repeat(Unrounded.One, squad)];
        for (int fight = 0; fight < fights; fight++)
        {
            Unrounded hurt = Unrounded.Of(squad) * numbers.Costs;
            for (int at = 0; at < left.Count; at++)
            {
                Unrounded taken = Unrounded.Least(hurt, left[at]);
                left[at] -= taken;
                hurt -= taken;
            }
            left = [.. left.Where(hp => hp > Unrounded.Dust).Select(hp => Unrounded.Least(Unrounded.One, hp + Unrounded.Of(numbers.Rest)))];
        }
        return left.ToSeq();
    }

    /// <summary>From fall to fall. The front of each side takes what all of the other do, and one of the squad does 1 in the whole length.</summary>
    private static Unrounded Length(List<Unrounded> squad, List<Unrounded> foes, Unrounded harm)
    {
        Unrounded lasted = Unrounded.Zero;
        while (squad.Count > 0 && foes.Count > 0)
        {
            Unrounded onSquad = harm * Unrounded.Of(foes.Count), onFoes = Unrounded.Of(squad.Count);
            Unrounded until = Unrounded.Least(squad[0] / onSquad, foes[0] / onFoes);
            lasted += until;
            squad[0] -= onSquad * until;
            foes[0] -= onFoes * until;
            if (squad[0] <= Unrounded.Dust) squad.RemoveAt(0);
            if (foes[0] <= Unrounded.Dust) foes.RemoveAt(0);
        }
        return lasted;
    }
}

public static class LastFight
{
    /// <summary>
    /// What is so much of an ordinary fight is less of the last one, where an ordinary squad is at its end: as much as would hurt that squad the same.
    /// </summary>
    /// <param name="fights">Of the whole quest.</param>
    public static Share InLastFight(this Reading reading, Share size, int squad, int fights)
    {
        Seq<Unrounded> left = reading.Get(Edge.All, (squad, squad, fights)).Squad;
        Unrounded hurt = Unrounded.Of(size * reading.The<FoeNumbers>().Costs);
        Seq<Unrounded> hurtMore = left.Select(hp => hp - hurt).Where(hp => hp > Unrounded.Dust).ToSeq();
        return hurtMore.Count == 0 ? size : (Edge.Weight(left) / Edge.Weight(hurtMore) - Unrounded.One).ToShare();
    }
}
