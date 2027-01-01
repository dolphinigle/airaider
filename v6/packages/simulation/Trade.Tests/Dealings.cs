using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.Trade.Tests;

/// <summary>What the tests of Trade do again and again.</summary>
internal static class Dealings
{
    public static readonly Key<BuildingKind> Market = new("market"), TheOffice = new("contracts-office"), Hall = new("broker-s-hall"), CaptiveMarket = new("captive-market");
    public static readonly Key<Good> Wood = new("wood"), Stone = new("stone"), Water = new("water");
    public static readonly Key<Skill> OfNature = new("nature"), OfLeadership = new("leadership");

    /// <summary>A company to whose office people come, while the world is of this level. Nothing hangs there yet.</summary>
    public static TestGame Open(int tier = 1, int level = 1, params Key<UpgradeKind>[] upgrades)
    {
        TestGame game = Company.With(new WorldOfLevel(level));
        game.Do(change => change.Build(TheOffice));
        game.Hold([("gold", 1_000_000), ("prestige", 1_000_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, 1_000_000.0))]);
        while (game.Now.Standing(TheOffice)!.Tier < tier) game.Must(new RaiseTier(TheOffice));
        foreach (Key<UpgradeKind> upgrade in upgrades) game.Must(new BuyUpgrade(upgrade));
        game.Hold([("gold", 1_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, 0.0))]);
        game.JoinsPlain(Standing.Merc, "cooking", 2);
        game.Empty();
        return game;
    }

    public static void Empty(this TestGame game) => game.Do(change =>
    {
        foreach (SideQuest quest in change.Now.SideQuests()) change.Drop(TradeState.SideQuests, quest.Id);
    });

    /// <summary>Somebody asks for exactly this.</summary>
    public static Id<SideQuest> Ask(this TestGame game, Asked what, double gold = 43, int weeks = 5, Func<SideQuest, SideQuest>? otherwise = null)
    {
        Id<SideQuest> id = default;
        game.Do(change =>
        {
            id = change.NewId<SideQuest>();
            SideQuest quest = new(id, what is AsksCaptive ? Board.Captives : Board.GoodsAndLoans, what, change.Now.Week(), change.Now.Week() + weeks - 1, 7) { Gold = Company.Much(gold) };
            change.Put(TradeState.SideQuests, id, otherwise is null ? quest : otherwise(quest));
        });
        return id;
    }

    /// <summary>A captive with this skill, at so many stars.</summary>
    public static Id<Unit> Caught(this TestGame game, string skill, double stars, bool obeys)
    {
        Id<Unit> captive = game.JoinsWith(Standing.Captive, (skill, stars));
        if (obeys) game.Obeys(captive);
        return captive;
    }

    public static void Obeys(this TestGame game, Id<Unit> captive) => game.Do(change => change.MoveObedience(captive, change.Now.ObedienceNeeded(captive)));

    public static Id<Relic> FindsRelic(this TestGame game)
    {
        Id<Relic> relic = default;
        game.Do(change =>
        {
            relic = change.MakeRelic(change.Dice("test relic", change.Now.Relics().Count), Star.Of(2), Amount.Of(300), Line.Of("test/from"));
            change.OpenRelic(relic);
        });
        return relic;
    }

    public static AsksCaptive Wants(Key<Skill> skill, double stars, double pays = 1.1, Condition? besides = null) => new(skill, Company.Stars(stars), 1, new((int)Math.Round(pays * Share.All.Parts))) { Besides = besides };

    /// <summary>A whole new week at the office: what nobody did lapses, and others come.</summary>
    public static void NextWeekAtTheOffice(this TestGame game)
    {
        game.Do(TradeModule.SideQuestsLapse);
        game.NextWeek();
        game.Do(TradeModule.SideQuestsCome);
    }
}

internal sealed class WorldOfLevel(int level) : Module
{
    public override void Add(Registry to) => to.Gives((_, stat) => stat.Name == FindsModule.WorldLevel.Name ? [new Bonus(Line.Of("test/world"), new WholeGame()) { Plus = Amount.Of(level - 1).Hundredths }] : []);
}
