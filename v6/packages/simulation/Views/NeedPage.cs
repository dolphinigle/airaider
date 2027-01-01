using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Views;

public enum PlateState
{
    On,
    Off,
    /// <summary>It is on, and there is nothing of it.</summary>
    Out,
    ForSale,
    /// <summary>The building's tier is too low, or something else comes first.</summary>
    Locked,
}

/// <summary>A good that meets a need, or the comforts of one tier that are somebody's very own.</summary>
/// <param name="Good">None: each has another, their own.</param>
/// <param name="Gives">Morale or Terror, to each who gets it.</param>
/// <param name="Getting">So many of them get it.</param>
/// <param name="Price">Of what isn't bought.</param>
/// <param name="Does">Turns it on or off, or buys it. None: it stays as it is, and <paramref name="WhyNot"/> says why.</param>
public sealed record NeedPlateView(Key<NeedItem>? Item, int Tier, Line Name, Named<Good>? Good, PlateState State, Amount Gives, int Getting, Seq<PriceView> Price, Command? Does, Line? WhyNot)
{
    /// <summary>What those of this tier wish for, each something else.</summary>
    public bool IsOwn => Good is null;
}

/// <summary>What a building gives everybody of one side: the sheet of a need.</summary>
/// <param name="People">So many have this need.</param>
/// <param name="Staff">Morale its workers give to each besides.</param>
/// <param name="IsFree">It is met for nothing this week, with all there is.</param>
public sealed record NeedPageView(Key<Need> Need, Line Name, Standing Whose, int People, Amount Staff, bool IsFree, Seq<NeedPlateView> Plates);

/// <summary>One of those who could get a good.</summary>
/// <param name="Wish">Their own comfort, where each has another.</param>
/// <param name="IsKept">It is the last they have of a basic need, so it can't be taken away.</param>
/// <param name="IsOut">There is nothing of their wish.</param>
public sealed record ServedView(PersonView Who, Named<Good>? Wish, bool Gets, bool IsKept, bool IsOut, Command Does);

/// <summary>Who gets a good.</summary>
/// <param name="Rule">None: their own comforts are each somebody's own.</param>
public sealed record ServingView(Line Name, Named<Good>? Good, RuleView? Rule, Seq<ServedView> Who);

/// <summary>Everybody gets it, nobody does, or those who are ticked.</summary>
/// <param name="NewcomersToo">None: it is the same for all, so nobody asks.</param>
/// <param name="Newcomers">Turns that round.</param>
public sealed record RuleView(bool IsForAll, bool IsForNobody, bool? NewcomersToo, Command ToAll, Command ToNobody, Command? Newcomers);

/// <summary>The goods that meet people's needs, where they are served (point 2745).</summary>
public static class NeedPages
{
    /// <summary>The needs this building meets, if it stands.</summary>
    public static NeedPageView? NeedPage(this Reading reading, Key<BuildingKind> building, UpgradesView upgrades)
    {
        if (reading.Def(building).Can.OfType<Serves>().Select(serves => reading.Def(serves.Need)).FirstOrDefault() is not { } need) return null;
        NeedNumbers numbers = reading.The<NeedNumbers>();
        Dictionary<Key<UpgradeKind>, (UpgradeView View, int Tier)> toBuy = upgrades.Tiers.SelectMany(tier => tier.Upgrades.Where(upgrade => upgrade.Kind is not null).Select(upgrade => (upgrade, tier.Tier))).ToDictionary(one => one.upgrade.Kind!.Value, one => one);
        Dictionary<Key<Good>, int> getting = reading.PageOf(need.Key).ToDictionary(line => line.Item.Good, line => line.Getting);
        IEnumerable<NeedPlateView> goods = reading.Defs<NeedItem>().Where(item => item.Need == need.Key).OrderBy(item => item.Tier).ThenBy(item => item.Upgrade is not null)
            .Select(item => Plate(reading, need, item, item.Upgrade is { } by ? toBuy[by].View : null, numbers.Of(need.Whose).Points, getting.GetValueOrDefault(item.Good)));
        IEnumerable<NeedPlateView> own = reading.Defs<UpgradeKind>().Where(kind => kind.Building == building)
            .SelectMany(kind => kind.Can.OfType<OwnComforts>().Select(comforts => Own(reading, toBuy[kind.Key].View, comforts.Tier, numbers.Of(need.Whose).Points)));
        return new(need.Key, reading.NameOf(need.Key), need.Whose, People(reading, need.Whose).Count, need.Whose == Standing.Merc ? reading.StaffPoints(need.Key) : Amount.Zero, reading.IsFree(need.Key), goods.Concat(own).OrderBy(plate => plate.Tier).ToSeq());
    }

    /// <summary>Who gets the good of this plate.</summary>
    public static ServingView Serving(this Reading reading, NeedPageView page, NeedPlateView plate)
    {
        Seq<Id<Unit>> people = People(reading, page.Whose);
        if (plate.Good is not { } good)
            return new(plate.Name, null, null, people.SelectMany(unit => reading.WishesOf(unit).Where(wish => wish.Tier == plate.Tier).Select(wish => One(unit, new(wish.Good, reading.NameOf(wish.Good))))).ToSeq());
        GoodFor what = new(page.Whose, good.Key);
        ServingRule rule = reading.RuleFor(what);
        bool isCustom = rule.To == ServedTo.Custom;
        return new(plate.Name, good, new(rule.To == ServedTo.Everyone, rule.To == ServedTo.Nobody, isCustom ? rule.NewcomersToo : null, new SetServing(what, ServedTo.Everyone), new SetServing(what, ServedTo.Nobody), isCustom ? new SetNewcomers(what, !rule.NewcomersToo) : null), people.Select(unit => One(unit, null)).ToSeq());

        ServedView One(Id<Unit> unit, Named<Good>? wish)
        {
            Key<Good> one = wish?.Key ?? plate.Good!.Key;
            bool gets = reading.Gets(unit, one);
            return new(reading.PersonView(unit), wish, gets, gets && reading.KeepsFor(unit, one) is not null, wish is not null && reading.Free(Holdings.Of(one)) <= Amount.Zero, new Tick(unit, one, !gets));
        }
    }

    private static NeedPlateView Plate(Reading reading, Need need, NeedItem item, UpgradeView? upgrade, Amount points, int getting)
    {
        NeedPlateView plate = new(item.Key, item.Tier, reading.NameOf(item), new(item.Good, reading.NameOf(item.Good)), PlateState.Locked, points, 0, [], null, upgrade?.WhyNot);
        if (upgrade is { State: UpgradeState.Later or UpgradeState.Waits }) return plate;
        if (upgrade is { State: UpgradeState.CanBuy or UpgradeState.Short }) return plate with { State = PlateState.ForSale, Price = upgrade.Price, Does = upgrade.Does };
        GoodFor what = new(need.Whose, item.Good);
        bool runs = item.Upgrade is not { } by || reading.Upgrade(by) is { Toggle.Runs: true }, isForNobody = reading.RuleFor(what).To == ServedTo.Nobody;
        // Off is off, whether the whole good is or only all the people are; the switch undoes whichever it is.
        Command turns = !runs ? new Switch(item.Upgrade!.Value, true) : isForNobody ? new SetServing(what, ServedTo.Everyone) : item.Upgrade is { } bought ? new Switch(bought, false) : new SetServing(what, ServedTo.Nobody);
        Refusal? no = reading.Refuse(turns);
        return plate with
        {
            State = !runs || isForNobody ? PlateState.Off : reading.Free(Holdings.Of(item.Good)) <= Amount.Zero ? PlateState.Out : PlateState.On,
            Getting = runs ? getting : 0,
            Does = no is null ? turns : null,
            WhyNot = no?.Why,
        };
    }

    private static NeedPlateView Own(Reading reading, UpgradeView upgrade, int tier, Amount points)
    {
        PlateState state = upgrade.State switch { UpgradeState.Bought => PlateState.On, UpgradeState.CanBuy or UpgradeState.Short => PlateState.ForSale, _ => PlateState.Locked };
        int have = state != PlateState.On ? 0 : reading.Mercs().Count(unit => reading.WishesOf(unit).Any(wish => wish.Tier == tier && reading.Gets(unit, wish.Good) && reading.Free(Holdings.Of(wish.Good)) > Amount.Zero));
        return new(null, tier, upgrade.Name, null, state, points, have, upgrade.Price, upgrade.Does, upgrade.WhyNot);
    }

    private static Seq<Id<Unit>> People(Reading reading, Standing whose) => whose == Standing.Merc ? reading.Mercs() : reading.Thralls();
}
