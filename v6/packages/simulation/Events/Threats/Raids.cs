using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>Raiders, and soldiers who collect a debt, come to the fort. Nobody has to fight them, but whoever isn't beaten takes gold.</summary>
internal static class Raids
{
    /// <summary>Somebody is worth a raid, or has made an enemy.</summary>
    private static bool IsWorthIt(Reading reading) => reading.PrestigeAtHome() >= reading.The<EventNumbers>().Raids.From
        || reading.FactionsAreOpen() && reading.Defs<Faction>().Any(faction => reading.FavourOf(faction.Key) < Amount.Zero);

    /// <summary>One that was due while nobody thought us worth it comes as soon as somebody does.</summary>
    public static void Come(Change change)
    {
        RaidNumbers numbers = change.Now.The<EventNumbers>().Raids;
        int week = change.Now.Week();
        if (change.Now.Of(EventState.Clocks.Part).NextRaid > week || !IsWorthIt(change.Now)) return;
        Dice dice = change.Dice("raid", week);
        change.Set(EventState.Clocks, change.Now.Of(EventState.Clocks.Part) with { NextRaid = week + numbers.Shortest + dice.Below(numbers.Longest - numbers.Shortest + 1) });
        Key<EnemyKind> by = dice.Pick(numbers.By);
        Id<Quest> card = change.AddCard(new(Origin.AtHome, numbers.Weeks) { AtMost = numbers.AtMost, Wish = new() { Against = by } });
        change.Put(EventState.Threats, card, new Raiders(by));
        change.Tell(new RaidCame(card, by));
    }

    /// <summary>Each faction that we owe thinks of it by itself, but sends nobody while its last ones still stand here.</summary>
    public static void Collect(Change change)
    {
        RaidNumbers numbers = change.Now.The<EventNumbers>().Raids;
        Dice dice = change.Dice("debt collectors", change.Now.Week());
        foreach (Key<Faction> faction in change.Now.Defs<Faction>().Select(faction => faction.Key).Where(change.Now.MayCollect).ToArray())
        {
            if (change.Now.Of(EventState.Threats.Table).Values.Contains(new Collectors(faction)) || dice.Below(numbers.CollectorsOneIn) != 0) continue;
            Id<Quest> card = change.AddCard(new(Origin.AtHome, numbers.Weeks) { Wish = change.Now.WishOfCollectors(dice, faction) });
            change.Put(EventState.Threats, card, new Collectors(faction));
            change.Tell(new CollectorsCame(card, faction));
        }
    }

    /// <summary>In the last week in which they can be beaten, a word of warning.</summary>
    public static void Warn(Change change)
    {
        foreach ((Id<Quest> card, Threat threat) in change.Now.Of(EventState.Threats.Table))
            if (threat is Raiders raiders && change.Now.Quest(card)!.LastWeek == change.Now.Week()) change.Tell(new RaidWarned(raiders.By));
    }

    /// <summary>Of some things they take first, as much as a fair part of what they want buys; the rest in gold. The less there is, the worse they behave.</summary>
    public static IEnumerable<Deed> Plunder(Change change, FortFell fell, Telling? telling)
    {
        EventNumbers numbers = change.Now.The<EventNumbers>();
        MoodKind raided = change.Now.Def(numbers.Moods.Raided);
        Key<Good>[] first = [.. telling?.Row.Does.OfType<RaidersTake>().Select(one => one.Good) ?? []];
        List<Deed> did = [];
        Amount taken = Amount.Zero;
        foreach (Key<Good> good in first)
        {
            Amount each = change.Now.WorthInGold(good), gone = change.TakeUpTo(Holdings.Of(good), (Unrounded.Of(fell.Takes).Times(1, first.Length) / Unrounded.Of(each)).ToWhole(), Doing.Why(change.Now));
            taken += (Unrounded.Of(gone) * Unrounded.Of(each)).ToWhole();
            did.Add(new(new MovesGood(good, Way.Down), Line.Of("events/good-less", ("good", change.Now.NameOf(good)), ("amount", gone))));
        }
        Amount gold = change.TakeUpTo(Holdings.Gold, taken < fell.Takes ? fell.Takes - taken : Amount.Zero, Doing.Why(change.Now));
        taken += gold;
        Amount least = Amount.Of(raided.Points), morale = fell.Takes <= taken ? least
            : (Unrounded.Of(least) + Unrounded.Of(numbers.Raids.AllShort - least) * (Unrounded.Of(fell.Takes - taken) / Unrounded.Of(fell.Takes))).ToAmount();
        foreach (Id<Unit> unit in change.Now.Mercs()) change.GiveMood(unit, raided.Key, morale);
        change.Tell(new FortPlundered(fell.By, fell.Takes, taken, morale));
        return [.. did, new(new MovesGold(Way.Down), Line.Of("events/gold-less", ("amount", gold))), new(new MovesMorale(Affects.Mercs, Way.Down), Line.Of("events/feels", ("whom", Line.Of("events/all-mercs")), ("mood", change.Now.NameOf(raided.Key))))];
    }

    public static Amount Takes(Reading reading, Quest quest) => (Unrounded.Of(quest.Budget) * reading.The<EventNumbers>().Raids.Takes).ToWhole();
}
