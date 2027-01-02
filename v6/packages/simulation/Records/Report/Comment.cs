using Misfits.Core;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Records;

/// <summary>Something of the week that is worth a word, in the report or under the small news.</summary>
/// <param name="Rank">What comes first when there is more than there is room for.</param>
/// <param name="After">A says it. Nothing says who A is: anybody here does. B is whom it is about.</param>
public sealed record Comment(Key<Comment> Key, Key<Moment> Moment, int Rank, Seq<Condition> After) : IRow<Comment>;

/// <summary>They had a hand in the good that was just made for the first time.</summary>
public sealed record MadeTheGood(Role<Id<Unit>> Who) : Condition
{
    protected override string IsAbout => nameof(GoodFirstMade);
}

internal static class Commenting
{
    /// <summary>The most worthy first, and by chance among those alike. Nobody speaks twice, nobody says what another has said, or what they said in the last report themselves, and of each thing one speaks.</summary>
    /// <param name="spoke">They have said something already.</param>
    public static Seq<(T On, Remark Says)> Comment<T>(this Reading reading, Dice dice, IEnumerable<(T On, FittingComment Fits)> on, int most, IReadOnlyCollection<Id<Unit>> spoke) where T : class
    {
        List<(T On, Remark Says)> said = [];
        Seq<Remark> last = reading.LastReport()?.Comments ?? [];
        foreach ((T thing, FittingComment one) in dice.Shuffle(on).OrderByDescending(one => reading.Def(one.Fits.Comment).Rank))
        {
            if (said.Count == most) break;
            Moment moment = reading.Def(reading.Def(one.Comment).Moment);
            if (said.Any(before => before.Says.Moment == moment.Key || ReferenceEquals(before.On, thing))) continue;
            Id<Unit>[] could = [.. (one.By.Count > 0 ? one.By : reading.Company()).Where(unit => unit != one.About && reading.IsHere(unit) && moment.Who.Contains(reading.Unit(unit).Standing)
                && !spoke.Contains(unit) && !last.Any(before => before.By == unit && before.Moment == moment.Key) && !said.Any(before => before.Says.By == unit))];
            if (could.Length > 0) said.Add((thing, reading.Say(dice, could[dice.Below(could.Length)], moment.Key, one.About)));
        }
        return [.. said];
    }
}
