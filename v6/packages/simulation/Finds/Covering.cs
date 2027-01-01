using Misfits.Calendar;
using Misfits.Core;
using Misfits.Items;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>
/// A find comes, and lies there unopened. Who or what it is is thrown now, from its own dice, so that their picture and texts are ready when somebody
/// opens it, and it is the same whenever that is. A forecast sees that something comes and no more.
/// </summary>
public static class Covering
{
    private static readonly Derived<TheGame, Seq<Find>> Shown = new("unopened finds", (reading, _) => reading.Of(FindState.Unopened.Table).Values.Where(find => find.Within is null)
        .OrderByDescending(find => find.Star).ThenBy(find => find.Kind).ThenBy(find => find.Id).ToSeq());

    /// <summary>The best first; of those the recruits, captives, relics and chests, each in the order in which they came.</summary>
    public static Seq<Find> Unopened(this Reading reading) => reading.Get(Shown);

    /// <summary>
    /// What a cover may be of: a skill or a people that is promised. Nothing: it is a plain one. Each of them, and the plain one, comes in two: standing or sitting,
    /// caged or tied, wrapped or veiled.
    /// </summary>
    public static Seq<Lean> CoversOf(Seq<Lean> leans) => leans.Where(lean => lean is SkillLean or PeopleLean).ToSeq();

    /// <summary>The one it wears.</summary>
    public static (Lean? Of, bool IsSecond) CoverOf(Find find) => CoversOf(find.Leans) is { Count: > 0 } all ? (all[find.Picture / 2 % all.Count], find.Picture % 2 == 1) : (null, find.Picture % 2 == 1);

    /// <summary>In gold.</summary>
    public static Amount ValueOf(this Reading reading, Find find) => find.Worth ?? reading.The<FindNumbers>().UnitWorths[find.Star.Place];

    /// <summary>The same of anything that was pulled.</summary>
    public static Amount WorthOf(this Reading reading, Loot loot) => loot switch
    {
        HoldingLoot holding => holding.HowMuch * reading.KindOf(holding.What)!.Gold!.Value.AsShare(),
        ItemLoot item => reading.WorthOf(item.Item),
        CoveredLoot covered => WorthOf(reading, covered.Find) ?? reading.The<FindNumbers>().UnitWorths[covered.Find.Star.Place],
        _ => throw new ArgumentOutOfRangeException(nameof(loot)),
    };

    /// <summary>The level of the world: that of what is found and fought.</summary>
    public static int WorldLevel(this Reading reading) => (int)Math.Max(1, reading.Raise(FindsModule.WorldLevel, Amount.Of(1)).Total.Hundredths / Amount.Of(1).Hundredths);

    public static Id<Find> AddCovered(this Change change, NewFind wanted, Source from)
    {
        Id<Find> id = Add(change, wanted, from, within: null);
        change.TellOf(id);
        return id;
    }

    /// <summary>From now on it is on the page.</summary>
    internal static void TellOf(this Change change, Id<Find> id)
    {
        Find find = change.Now.Row(FindState.Unopened.Table, id)!;
        if (!change.Now.Of(FindState.Counts.Part).HadFirst)
        {
            change.Set(FindState.Counts, new(HadFirst: true));
            change.Tell(new FirstFind());
        }
        change.Tell(new FindCame(id, find.Kind, find.Star, find.From, find.Star >= change.Now.The<FindNumbers>().RareUnopened));
    }

    private static Id<Find> Add(Change change, NewFind wanted, Source from, Id<Find>? within)
    {
        Id<Find> id = change.NewId<Find>();
        Find find = new(id, wanted.Kind, wanted.Star, from, change.Now.Week()) { Within = within, Worth = WorthOf(change.Now, wanted) };
        change.Put(FindState.Unopened, id, find);
        change.Unseen(unseen => unseen.Put(FindState.Unopened, id, Behind(unseen, unseen.Dice("find", id.Number), find, wanted)));
        return id;
    }

    private static Amount? WorthOf(Reading reading, NewFind wanted) => wanted.Worth ?? wanted.Kind switch
    {
        FindKind.Relic => Stars.At(reading.The<FindNumbers>().RelicWorths, wanted.Level),
        FindKind.Chest => reading.The<FindNumbers>().ChestWorths[wanted.Star.Whole - 1],
        _ => null,
    };

    private static Find Behind(Change change, Dice dice, Find find, NewFind wanted)
    {
        switch (find.Kind)
        {
            case FindKind.Relic:
                return find with { Relic = change.MakeRelic(dice, find.Star, find.Worth!.Value, find.From.Says), Picture = dice.Below(2) };
            case FindKind.Chest:
                int picture = dice.Below(change.Now.The<FindNumbers>().ChestPictures);
                Seq<Loot> loot = change.Now.PullForChest(dice, wanted, find.Worth!.Value);
                foreach (CoveredLoot covered in loot.OfType<CoveredLoot>()) Add(change, covered.Find, find.From, within: find.Id);
                return find with { Picture = picture, Inside = loot.Where(one => one is not CoveredLoot).ToSeq() };
            default:
                Seq<Lean> leans = change.Now.LeansFor(dice, wanted, find.From);
                Order order = new(find.Kind == FindKind.Captive ? Standing.Captive : Standing.Merc, find.From.Says) { WeKnowTheRest = find.From.WeWereThere, Leans = leans, Taste = wanted.Taste };
                return find with { Leans = leans, Unit = change.Make(order), Picture = dice.Below(2 * Math.Max(1, CoversOf(leans).Count)) };
        }
    }
}
