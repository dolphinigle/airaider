using Misfits.Core;

namespace Misfits.Fight;

/// <summary>What an ordinary squad has by then. Foes are made to match it.</summary>
/// <param name="Levels">At these the rest is known; between them it grows evenly.</param>
/// <param name="Relic">What a relic adds to damage.</param>
/// <param name="Mods">How many mods an attack has.</param>
/// <param name="ModWorth">What each of them adds.</param>
public sealed record ExpectedNumbers(Key<ExpectedNumbers> Key, Seq<int> Levels, Seq<Share> Relic, Seq<Share> Mods, Share ModWorth) : IRow<ExpectedNumbers>;

public static class Expected
{
    /// <summary>How much more an ordinary one of the squad does at this level than one with nothing but their skill.</summary>
    public static Share ExpectedBonus(this Reading reading, Key<Difficulty> difficulty, int level)
    {
        ExpectedNumbers numbers = reading.The<ExpectedNumbers>();
        return (Share.All + Between(numbers.Relic)) * (Share.All + numbers.ModWorth * Between(numbers.Mods)) * (Share.All + reading.Def(difficulty).Items) - Share.All;

        Share Between(Seq<Share> known)
        {
            int from = Math.Max(0, numbers.Levels.TakeWhile(one => one <= level).Count() - 1);
            if (from == known.Count - 1 || level <= numbers.Levels[0]) return known[from];
            return known[from] + new Share(Rounding.Divide((Int128)(known[from + 1] - known[from]).Parts * (level - numbers.Levels[from]), numbers.Levels[from + 1] - numbers.Levels[from]));
        }
    }
}
