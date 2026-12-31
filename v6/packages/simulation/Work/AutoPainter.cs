using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;

namespace Misfits.Work;

/// <summary>
/// Chooses for a building what it makes, tile by tile, as far as the work goes: of what will be the least left after a week like the last.
/// It looks at goods and hands as the tiles before leave them.
/// </summary>
internal sealed class AutoPainter
{
    /// <summary>From this step on it knows lower limits and priorities.</summary>
    public const int WithLimits = 2;

    private readonly Reading _reading;
    private readonly Painting _painting;
    private readonly Shelf _shelf;
    private readonly Hands _hands;
    private readonly bool _knowsLimits;
    /// <summary>Every good it may make, the simplest first, which wins when two are as short; with the ways to make it, the first one first.</summary>
    private readonly Recipe[][] _goods;
    private readonly List<PassedOver> _passedOver = [];

    public AutoPainter(Reading reading, Building building, Painting painting, Shelf shelf, Hands hands)
    {
        (_reading, _painting, _shelf, _hands) = (reading, painting, shelf, hands);
        _knowsLimits = building.AutoLevel >= WithLimits;
        Key<Season> season = reading.SeasonOf(reading.Week()).Key;
        _goods = [.. from recipe in reading.Unlocked(building.Kind)
                     where !recipe.NotIn.Contains(season) && !painting.Never.Contains(recipe.Key)
                     group recipe by recipe.Makes into ways
                     orderby reading.Def(ways.Key).Tier
                     select ways.ToArray()];
    }

    public Seq<PassedOver> PassedOver => _passedOver.ToSeq();

    /// <summary>What to make on the next tile. What nothing better can be found for keeps its paint, unless that is never wanted.</summary>
    public Key<Recipe>? Paint(Key<Recipe>? painted)
    {
        Key<Recipe>? kept = painted is { } old && _painting.Never.Contains(old) ? null : painted;
        if (_hands.Left <= Share.None) return kept;
        Recipe[][] wanted = [.. _goods.Where(ways => IsWanted(ways[0].Makes))];
        bool isUrgent = wanted.Any(ways => IsLow(ways[0].Makes) && Possible(ways) is not null);
        foreach (Recipe[] ways in wanted.Where(ways => !isUrgent || IsLow(ways[0].Makes)).OrderByDescending(ways => isUrgent ? Priority(ways[0].Makes) : 0).ThenBy(ways => LeftAfterAWeek(ways[0].Makes)))
        {
            if (Possible(ways) is { } way) return way.Key;
            PassOver(ways[0]);
        }
        return kept;
    }

    private bool IsWanted(Key<Good> good) =>
        !(LeftAfterAWeek(good) >= _painting.LimitsOf(good).Until) && _hands.LeftFor(_reading.LevelFor(good)) > Share.None;

    /// <summary>Without a limit of its own a good is low when a week like the last would use up more than there is.</summary>
    private bool IsLow(Key<Good> good) => LeftAfterAWeek(good) < (_knowsLimits ? _painting.LimitsOf(good).AtLeast : Amount.Zero);

    private int Priority(Key<Good> good) => _knowsLimits ? _painting.LimitsOf(good).Priority : Limits.None.Priority;

    private Amount LeftAfterAWeek(Key<Good> good) => _shelf[good] - _reading.UsedInAWeek(good);

    private Recipe? Possible(Recipe[] ways) => ways.FirstOrDefault(way => _shelf.Missing(way).Count == 0);

    /// <summary>Told once, and only of what the fort has had before: what it never had isn't short, only not thought of yet.</summary>
    private void PassOver(Recipe way)
    {
        Seq<Key<Good>> missing = _shelf.Missing(way);
        if (missing.All(good => _reading.HasHad(good)) && _passedOver.All(one => one.Good != way.Makes)) _passedOver.Add(new(way.Makes, missing));
    }
}
