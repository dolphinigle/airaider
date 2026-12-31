using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Relations;

/// <summary>A little more gets done beside a friend, and a little more beside a rival. Several of either count once.</summary>
internal static class BesideEachOther
{
    public static void Add(Registry to) => to.GivesTo<OneUnit>((reading, stat, whom) => stat != WorkModule.UnitWork ? [] : AtWork(reading, whom));

    /// <summary>In every building where one of them works, so that it is seen before somebody is sent there.</summary>
    private static IEnumerable<Bonus> AtWork(Reading reading, OneUnit whom)
    {
        RelationNumbers numbers = reading.The<RelationNumbers>();
        return Of(side => side.Pair.AreFriendly, numbers.WorkBesideAFriend, Line.Of("relations/beside-a-friend")).Concat(Of(side => side.Pair.AreHostile, numbers.WorkBesideARival, Line.Of("relations/beside-a-rival")));

        IEnumerable<Bonus> Of(Func<Side, bool> which, Share more, Line why) => reading.SidesOf(whom.Unit).Where(which)
            .Select(side => reading.WorkplaceOf(side.Other)).OfType<Key<BuildingKind>>().Distinct()
            .Select(building => new Bonus(why, whom) { Of = building.Name, Share = more });
    }
}
