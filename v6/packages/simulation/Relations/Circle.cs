using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>Everybody who is here, two by two, for the step in which they meet: read once, written back once.</summary>
internal sealed class Circle
{
    private readonly Change _change;
    private readonly Heart[] _people;
    private readonly Dictionary<Id<Unit>, int> _places;
    private readonly Twosome[] _pairs;
    private readonly bool[] _areTaken;
    private readonly int[] _ties;

    public Circle(Change change)
    {
        _change = change;
        Reading now = change.Now;
        Numbers = now.The<RelationNumbers>();
        Week = now.Week();
        _people = [.. now.Company().Order().Select(now.HeartOf)];
        _places = Enumerable.Range(0, _people.Length).ToDictionary(at => _people[at].Unit);
        _areTaken = [.. _people.Select(one => now.IsTaken(one.Unit))];
        _ties = new int[_people.Length];
        _pairs = new Twosome[_people.Length * (_people.Length - 1) / 2];
        for (int second = 1; second < _people.Length; second++)
        {
            Dictionary<Id<Unit>, Key<Tie>> kin = now.RelativesOf(_people[second].Unit).Where(relative => relative.Unit is not null).ToDictionary(relative => relative.Unit!.Value, relative => relative.Tie);
            for (int first = 0; first < second; first++)
            {
                (Heart one, Heart other) = (_people[first], _people[second]);
                Key<Tie>? tie = kin.TryGetValue(one.Unit, out Key<Tie> found) ? found : null;
                _pairs[PlaceOf(first, second)] = new(Numbers, one, other, now.NaturalChemistry(one, other, tie is not null), now.FixedOpinion(one, other, tie));
            }
        }
        foreach ((PairOf two, Pair pair) in now.Of(RelationState.Pairs.Table))
        {
            if (pair.StillSince is not null) continue;
            Between(two.First, two.Second).Begin(pair, Week);
            CountTie(two, pair.IsTie ? 1 : 0);
        }
    }

    public RelationNumbers Numbers { get; }
    public int Week { get; }
    public IReadOnlyList<Twosome> Pairs => _pairs;
    public IReadOnlyList<Heart> People => _people;

    public Twosome Between(Id<Unit> a, Id<Unit> b) => _pairs[PlaceOf(_places[a], _places[b])];

    /// <summary>All of somebody's, in the order of the others.</summary>
    public IEnumerable<Twosome> PairsOf(Id<Unit> unit)
    {
        int at = _places[unit];
        for (int other = 0; other < _people.Length; other++)
            if (other != at) yield return _pairs[PlaceOf(at, other)];
    }

    /// <summary>To how many others they mean something.</summary>
    public int TiesOf(Heart one) => _ties[_places[one.Unit]];

    /// <summary>A couple with somebody, and be it with one who is retired.</summary>
    public bool IsTaken(Heart one) => _areTaken[_places[one.Unit]];

    public void Becomes(Twosome two, Pair pair)
    {
        Pair was = two.Pair;
        two.Becomes(pair);
        CountTie(two.Key, (pair.IsTie ? 1 : 0) - (was.IsTie ? 1 : 0));
        if (pair.IsCouple != was.IsCouple) (_areTaken[_places[two.First.Unit]], _areTaken[_places[two.Second.Unit]]) = (pair.IsCouple, pair.IsCouple);
    }

    public Dice DiceOf(Twosome two) => two.Dice ??= _change.Dice("relations", two.First.Unit.Number, two.Second.Unit.Number, Week);

    public void WriteBack()
    {
        ImmutableSortedDictionary<PairOf, Pair>.Builder rows = _change.Now.Of(RelationState.Pairs.Table).ToBuilder();
        foreach (Twosome two in _pairs)
        {
            if (!two.Pair.Equals(Pair.Strangers)) rows[two.Key] = two.Pair;
            else rows.Remove(two.Key);
        }
        _change.All(RelationState.Pairs, rows.ToImmutable());
    }

    private void CountTie(PairOf two, int more)
    {
        _ties[_places[two.First]] += more;
        _ties[_places[two.Second]] += more;
    }

    private static int PlaceOf(int a, int b) => a < b ? b * (b - 1) / 2 + a : a * (a - 1) / 2 + b;
}
