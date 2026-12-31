using Misfits.Core;
using Misfits.Relics;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>What is under a cover is shown. Nothing is thrown and nothing is decided here: whoever is found waits.</summary>
internal static class Opening
{
    public static void Add(Registry to)
    {
        to.Command<OpenFinds>(WhyNot, Open);
        to.Offer<Id<Find>>((_, find) => [new OpenFinds([find])]);
    }

    private static Refusal? WhyNot(Reading reading, OpenFinds open)
    {
        int most = reading.The<FindNumbers>().AtOnce;
        return open.Finds.Count == 0 ? Refusal.Because("finds/none-picked")
            : open.Finds.Count > most ? Refusal.Because("finds/too-many", ("most", Amount.Of(most)))
            : open.Finds.Distinct().Count() < open.Finds.Count || open.Finds.Any(find => reading.Row(FindState.Unopened.Table, find) is not { Within: null }) ? Refusal.Because("finds/not-there")
            : null;
    }

    private static void Open(Change change, OpenFinds open)
    {
        // Few stars first: those are shown together, the great ones each by itself.
        Find[] finds = [.. open.Finds.Select(find => change.Now.Row(FindState.Unopened.Table, find)!).OrderBy(find => find.Star).ThenBy(find => find.Id)];
        change.Tell(new Opened(finds.ToSeq()));
        foreach (Find find in finds)
        {
            change.Drop(FindState.Unopened, find.Id);
            if (find.Kind == FindKind.Chest) OpenChest(change, find);
            if (find.Relic is { } relic)
            {
                change.OpenRelic(relic);
                SayIfRare(change, find, change.Now.Relic(relic).Star);
            }
            if (find.Unit is { } unit)
            {
                change.Put(FindState.Waiting, unit, new(change.Now.The<FindNumbers>().WaitWeeks, find.From.BroughtBy));
                SayIfRare(change, find, change.Now.StarOf(unit));
            }
        }
    }

    private static void OpenChest(Change change, Find chest)
    {
        Find[] covered = [.. change.Now.Of(FindState.Unopened.Table).Values.Where(find => find.Within == chest.Id)];
        change.Tell(new ChestOpened(chest.Id, chest.Inside, covered.Select(find => find.Id).ToSeq()));
        foreach (Loot loot in chest.Inside) change.GiveOpen(loot, chest.From);
        foreach (Find find in covered)
        {
            change.Put(FindState.Unopened, find.Id, find with { Within = null });
            change.TellOf(find.Id);
        }
    }

    private static void SayIfRare(Change change, Find find, Star star)
    {
        if (star >= change.Now.The<FindNumbers>().RareOpened) change.Tell(new RareFound(find, star));
    }
}
