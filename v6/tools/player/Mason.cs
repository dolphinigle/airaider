using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Player;

/// <summary>Builds and buys: beds first, then work for whoever has none, then whatever is cheapest.</summary>
internal sealed class Mason(Hands hands, Purse purse)
{
    private const int ThingsAWeek = 6;

    private Reading Now => hands.Now;

    public void Builds()
    {
        for (int bought = 0; bought < ThingsAWeek; bought++)
        {
            if (Now.OpenPlaces().All(where => Now.BuildingAt(where) is not null)) purse.BuyCheapest(Now.Openable().Select(where => new OpenPlace(where)));
            if (!purse.BuyCheapest(Urgent()) && !purse.BuyCheapest(Anything())) break;
        }
        foreach (Key<Decoration> decoration in Now.Chest().Where(one => !Now.Def(one).IsUnlimited))
            hands.DoFirst(Now.FreeSpots(decoration).Select(where => new PutUp(decoration, where)));
    }

    private IEnumerable<Command> Urgent()
    {
        bool isBedMissing = Now.FreeBeds(Standing.Merc) == 0, isPenMissing = Now.FreePens() == 0, isWorkMissing = Now.WithoutJob().Count > 0;
        return from way in Buildings()
               let can = Now.Def(way.Building).Can
               where isBedMissing && can.OfType<Houses>().Any() || isPenMissing && can.OfType<HoldsCaptives>().Any() || isWorkMissing && Now.Def(way.Building).Jobs.Any(job => job.IsWork)
               select way.Command;
    }

    private IEnumerable<Command> Anything() =>
    [
        .. Buildings().Select(way => way.Command),
        .. Now.Buildings().SelectMany(building => Now.Choices(building.Kind)).Select(way => way.Command).Where(IsWorthIt),
    ];

    /// <summary>A place is only taken where one is free: nothing is pulled down for it.</summary>
    private IEnumerable<(Key<BuildingKind> Building, Command Command)> Buildings() =>
        from kind in Now.Defs<BuildingKind>()
        let stands = Now.Standing(kind.Key) is not null
        where !stands || Now.MayGetRoom(kind.Key)
        let free = Now.PlacesFor(kind.Key).Where(where => Now.BuildingAt(where) is null).ToSeq()
        where free.Count > 0
        select (kind.Key, stands ? (Command)new AddRoom(kind.Key, free[0]) : new Build(kind.Key, free[0]));

    private bool IsWorthIt(Command command) => command switch
    {
        // More tiles only where work is wasted for want of them.
        BuyTiles buy => buy.These.All(these => Now.MissingTiles(these.Building) >= these.HowMany),
        RaiseTier or BuyUpgrade or RaiseGoldLevel or BuyAuto => true,
        _ => false,
    };
}
