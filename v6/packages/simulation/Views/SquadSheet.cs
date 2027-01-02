using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>The squad for the picked quest: who stands where, what each is good for there, and what they could take along.</summary>
/// <param name="Seats">From the front, one for each place of the quest.</param>
/// <param name="Cost">What all they take along uses up as they leave.</param>
/// <param name="Lacks">Why they can't be sent as it is. None: they can, or were.</param>
public sealed record SquadSheet(QuestNotice Notice, Seq<SquadSeat> Seats, Seq<PriceView> Cost, SquadLacks? Lacks);

public enum SquadLacks { People, AMerc }

/// <param name="Place">From the front, 1.</param>
/// <param name="Items">What somebody here could carry: first those for their way to fight, then those for everybody. Empty while nobody is here.</param>
public sealed record SquadSeat(int Place, SquadMember? Who, Seq<ItemChoice> Items);

/// <param name="Damage">What they do in a second, with what they carry.</param>
/// <param name="Hp">All of it, with what they carry.</param>
/// <param name="Match">What the enemy thinks of their kind of damage.</param>
/// <param name="Checks">The stops at which it is them who try, with the level they try it at and how likely they pass.</param>
public sealed record SquadMember(Id<Unit> Unit, string Name, Key<Look> Look, Star Star, Key<Skill> Class, Amount Damage, Amount Hp, Key<DamageKind> Element, Match Match, Seq<CheckOfSeat> Checks, Key<BattleItem>? Item);

/// <param name="Stop">Its number on the notice, from 0.</param>
public sealed record CheckOfSeat(int Stop, Key<Skill> Skill, Amount Level, Share Chance);

/// <param name="About">What it does besides what it is made against.</param>
/// <param name="Price">The goods it uses up, of all that is here.</param>
/// <param name="Beats">The foes' mod it is made against.</param>
/// <param name="BeatsHere">And these foes have it.</param>
/// <param name="CarriedBy">The place of whoever has it now.</param>
/// <param name="Does">None: they carry it, or can't.</param>
/// <param name="Buys">What is missing for it, and then the item, in one press.</param>
public sealed record ItemChoice(Key<BattleItem> Item, Line Name, int Tier, bool IsForAll, Seq<Line> About, Seq<PriceView> Price, Named<FoeMod>? Beats, bool BeatsHere, int? CarriedBy, Line? WhyNot, Pack? Does, BuysMissingView? Buys);

public static class SquadSheets
{
    private static readonly Derived<TheGame, SquadSheet?> View = new("the squad's sheet", (reading, _) => reading.PlannedQuest() is { } quest ? Sheet(reading, quest) : null);

    /// <summary>None: no quest is picked.</summary>
    public static SquadSheet? SquadSheet(this Reading reading) => reading.Get(View);

    /// <summary>What the squad lacks that can't leave yet.</summary>
    internal static SquadLacks LacksOf(this Reading reading, Quest quest) => reading.ChosenFor(quest.Id).Count < quest.Size ? SquadLacks.People : SquadLacks.AMerc;

    private static SquadSheet Sheet(Reading reading, Quest quest)
    {
        Plan plan = reading.PlanNow();
        Seq<SquadSeat> seats = Enumerable.Range(0, quest.Size).Select(place => place < plan.Squad.Count ? Seat(reading, quest, plan, place) : new SquadSeat(place + 1, null, [])).ToSeq();
        SquadLacks? lacks = reading.IsSquadReady(quest.Id) ? null : reading.LacksOf(quest);
        return new(reading.QuestBoardView().Notices.First(notice => notice.Id == quest.Id), seats, BuildShown.Price(reading, reading.PackCost()), lacks);
    }

    private static SquadSeat Seat(Reading reading, Quest quest, Plan plan, int place)
    {
        Goer goer = plan.Squad[place];
        Unit unit = reading.Unit(goer.Unit);
        Fighter fighter = reading.FighterOf(goer.Unit, goer.Item);
        EnemyKind enemy = reading.Def(reading.EnemyOf(quest));
        IEnumerable<CheckOfSeat> checks = reading.ChecksAhead(quest, plan.Squad).Where(check => check.By == goer.Unit).Select(check => new CheckOfSeat(check.Room, check.Skill, reading.WorkingLevel(goer.Unit, check.Skill).Total, check.Chance));
        Match match = fighter.Element == enemy.WeakTo ? Match.Weak : fighter.Element == enemy.Resists ? Match.Resisted : Match.Usual;
        return new(place + 1, new(goer.Unit, unit.Name.Given, unit.Look, reading.StarOf(goer.Unit), fighter.Class, fighter.Damage, fighter.MaxHp, fighter.Element, match, checks.ToSeq(), goer.Item), Choices(reading, quest, plan, goer));
    }

    private static Seq<ItemChoice> Choices(Reading reading, Quest quest, Plan plan, Goer goer) => reading.OpenBattleItems()
        .Where(item => reading.MayCarry(goer.Unit, item.Key)).OrderBy(item => item.OnlyFor is null).ThenBy(item => item.Tier)
        .Select(item => Choice(reading, quest, plan, goer, item)).ToSeq();

    private static ItemChoice Choice(Reading reading, Quest quest, Plan plan, Goer goer, BattleItem item)
    {
        Pack pack = new(goer.Unit, item.Key);
        bool hasIt = goer.Item == item.Key;
        Line? whyNot = hasIt ? null : reading.Refuse(pack)?.Why;
        int carrier = plan.Squad.ToList().FindIndex(one => one.Item == item.Key);
        Key<FoeMod>? beats = item.Does.OfType<Answers>().FirstOrDefault()?.Mod;
        return new(item.Key, reading.NameOf(item.Key), item.Tier, item.OnlyFor is null, reading.AboutItem(item), BuildShown.Price(reading, new() { Pays = reading.ItemCost(quest, item.Key) }), beats is { } against ? new(against, reading.NameOf(against)) : null, beats is { } mod && HasIt(quest, mod),
            hasIt ? plan.Squad.ToList().IndexOf(goer) + 1 : carrier < 0 ? null : carrier + 1, whyNot, hasIt || whyNot is not null ? null : pack,
            whyNot is null ? null : reading.BuysMissing(pack));
    }

    /// <summary>All of them have it, or one of them by itself.</summary>
    private static bool HasIt(Quest quest, Key<FoeMod> mod) => quest.Mods.Contains(mod) || quest.Rooms.OfType<FightRoom>().SelectMany(fight => fight.Foes).Any(foe => foe.Starred.Any(one => one.Mod == mod));
}
