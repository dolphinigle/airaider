using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Stock;

namespace Misfits.Events;

/// <summary>What an event brings to the gate, and what it does to the world outside: finds, items, quests, favour.</summary>
internal static class ToTheFort
{
    /// <summary>Of the event's stars, and covered.</summary>
    public static Deed Bring(Doing doing, BringsFind find)
    {
        NewFind wanted = new(find.Kind, doing.Row.Star) { Level = doing.Now.WorldLevel(), OneOf = find.OneOf };
        if (find.From is { } faction) wanted = wanted with { Leans = doing.Now.LeansOf(faction), Taste = doing.Now.TasteOf(faction) };
        if (find.People is { } people) wanted = wanted with { Leans = [new Units.PeopleLean(doing.Now.The<FindNumbers>().Sure, people)] };
        if (doing.GenderOf(find) is { } gender) wanted = wanted with { Leans = [.. wanted.Leans, new Units.GenderLean(doing.Now.The<FindNumbers>().Sure, gender)] };
        doing.Change.AddCovered(wanted, new(Doing.Why(doing.Now), WeWereThere: false));
        (string, Said) stars = ("stars", Amount.Of(wanted.Star.Whole));
        return new(find, find.Kind switch
        {
            FindKind.Relic => Line.Of("events/brings-relic", stars),
            FindKind.Chest => Line.Of("events/brings-chest", stars),
            FindKind.Captive => Line.Of("events/brings-captive", stars),
            _ => Line.Of("events/brings-recruit", stars),
        });
    }

    public static Deed Bring(Doing doing, BringsItem item)
    {
        ItemKind kind = doing.Now.Def(item.Kind);
        Star? star = kind.Stars.Count == 0 ? null : item.Star ?? doing.Row.Star;
        Item brought = new(item.Kind, star, item.Skill ?? doing.Now.DealSkillFor(doing.Dice, kind, star));
        doing.Change.GiveItem(brought);
        return new(item, Line.Of("events/brings-item", ("item", doing.Now.NameOf(brought))));
    }

    /// <summary>A quest like those of the board, and on top of its loot what it is surely worth going for.</summary>
    public static Deed Bring(Doing doing, BringsQuest quest)
    {
        Seq<Loot> besides = quest.Prize switch
        {
            Prize.Ordinary => [],
            Prize.Gold => [new HoldingLoot(Holdings.Gold, (doing.Worth<BringsQuest>(_ => true) * Unrounded.Of(doing.Now.The<StockNumbers>().GoldForWork)).ToWhole(), null)],
            Prize.Good => [Goods(quest.Good!.Value)],
            Prize.Relic => [Covered(FindKind.Relic)],
            Prize.Chest => [Covered(FindKind.Chest)],
            _ => [Covered(FindKind.Captive)],
        };
        Id<Quest> card = doing.Change.AddCard(new(Origin.Outside, Weeks: 1) { Besides = besides });
        return new(quest, Line.Of("events/brings-quest", ("quest", doing.Now.NameOf(card))));

        Loot Goods(Key<Good> good) => new HoldingLoot(Holdings.Of(good), ToGoods.AmountOf(doing.Now, good, doing.Worth<BringsQuest>(_ => true)), doing.Now.RarityOf(doing.Now.Def(good)));

        Loot Covered(FindKind kind) => new CoveredLoot(new(kind, doing.Row.Star) { Level = doing.Now.WorldLevel() }, doing.Now.RarityOf(kind, doing.Row.Star));
    }

    public static Deed Move(Doing doing, MovesFavour favour)
    {
        Key<Faction> faction = favour.Of ?? (favour.OrOf == AnyFaction.OfOurLand ? doing.Now.FactionOf(doing.Now.HomeLand()!.Country) : doing.Dice.Pick(doing.Now.Defs<Faction>()).Key);
        Amount by = (doing.Worth<MovesFavour>(one => one.Way == favour.Way) / doing.Now.The<FactionNumbers>().WorkForFavour).ToWhole();
        doing.Change.AddFavour(faction, favour.Way == Way.Up ? by : -by, Doing.Why(doing.Now));
        (string, Said)[] with = [("faction", doing.Now.NameOf(faction)), ("amount", by)];
        return new(favour, favour.Way == Way.Up ? Line.Of("events/favour-more", with) : Line.Of("events/favour-less", with));
    }

    /// <summary>Of a kind of land any one of the map's, but no city.</summary>
    public static Deed Lay(Doing doing, LaysOnQuests lays)
    {
        int weeks = doing.Size.OnQuests ?? throw new InvalidOperationException($"{doing.Row.Key} does what no event of its stars does.");
        Key<Land>? land = lays.Land is { } kind ? doing.Dice.Pick([.. CanLieOn(doing.Now, kind)]).Key : null;
        if (land is { } picked) doing.Named.Add(new("land", doing.Now.NameOf(picked)));
        QuestCondition what = doing.Now.Def(lays.What);
        Amount favour = what.PaysFavour ? (doing.Worth<LaysOnQuests>(_ => true) / doing.Now.The<FactionNumbers>().WorkForFavour).ToWhole() : Amount.Zero;
        doing.Change.Lay(new(lays.What, doing.Now.Week() + weeks - 1) { Land = land, Country = lays.Country, Enemy = lays.Enemy, Favour = favour });
        return new(lays, land is { } there ? On(doing.Now.NameOf(there)) : lays.Country is { } country ? On(doing.Now.NameOf(country)) : lays.Enemy is { } enemy ? On(doing.Now.NameOf(enemy)) : Line.Of("events/on-all-quests", ("what", doing.Now.NameOf(what.Key))), weeks);

        Line On(Line where) => Line.Of("events/on-quests", ("what", doing.Now.NameOf(what.Key)), ("where", where));
    }

    /// <summary>Whether quests lead yet to what it lies on (D-1103 point 4780).</summary>
    public static bool IsTimeFor(Reading reading, LaysOnQuests lays) =>
        (lays.Enemy is not { } enemy || reading.IsOpen(enemy)) && (lays.Land is not { } kind || CanLieOn(reading, kind).Any());

    private static IEnumerable<Land> CanLieOn(Reading reading, Key<LandKind> kind) => reading.Defs<Land>().Where(land => land.Kind == kind && !land.IsCity && reading.IsOpen(land.Key));

    public static Deed Fill(Doing doing, FillsBoard fills)
    {
        doing.Change.AllQuestsFrom(fills.From);
        return new(fills, Line.Of("events/all-quests-from", ("faction", doing.Now.NameOf(fills.From))), Weeks: 1);
    }
}
