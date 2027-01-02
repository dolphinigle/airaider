using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Quests;

namespace Misfits.Views;

/// <summary>The popups of the world outside and of what our people are known for: a faction, a condition on the quests, an epithet (popups.md).</summary>
internal static class WorldTopics
{
    /// <summary>What it is to us now, and the most important thing that our next step with it brings; then what it likes to give.</summary>
    public static TopicView OfFaction(Reading reading, Topic.OfFaction of)
    {
        Faction faction = reading.Def(of.Faction);
        List<FactView> facts = [];
        if (reading.FactionsAreOpen())
        {
            facts.Add(new(FactSign.Favour, null, null, reading.NameOf(of.Faction, reading.StepOf(of.Faction).Key), Line.Of("things/favour-now"), new FactNumber.Much(reading.FavourOf(of.Faction)), reading.IsInDebtTo(of.Faction) ? Feel.Bad : Feel.Good));
            if (reading.NextStepOf(of.Faction) is { From: { } from } next)
                facts.Add(new(FactSign.Favour, null, null, reading.NameOf(of.Faction, next.Key), Brings(EmbassyShown.Brings(reading, next)), new FactNumber.Much(from), Feel.Plain, IsLocked: true));
        }
        foreach (Relation relation in reading.Relations().Where(one => one.IsRunning && one.LastWeek >= reading.Week() && (one.A == of.Faction || one.B == of.Faction)))
        {
            Key<Faction> other = relation.A == of.Faction ? relation.B : relation.A;
            facts.Add(new(null, new Topic.OfFaction(other), null, Line.Of("things/relation-with", ("relation", reading.NameOf(relation.Kind)), ("faction", NameOf(reading, other))), Line.Of("things/weeks-left"),
                new FactNumber.Much(Amount.Of(relation.LastWeek!.Value - reading.Week() + 1)), Feel.Plain));
        }
        facts.Add(new(null, new Topic.OfPeople(faction.People), null, reading.NameOf(faction.People), Line.Of("things/its-people"), null, Feel.Plain));
        facts.Add(new(null, new Topic.OfEnemyType(faction.AsEnemies), null, reading.NameOf(faction.AsEnemies), Line.Of("things/as-enemies"), null, Feel.Plain));
        Line gives = Line.Of("things/likes-to-give");
        return new(of, NameOf(reading, of.Faction), Line.Of("things/faction"), reading.WordOf(of.Faction, "home"), null, facts.ToSeq(),
            [
                .. faction.LikesGold ? [new FactView(FactSign.Gold, null, null, Line.Of("things/gold"), gives, null, Feel.Plain)] : Array.Empty<FactView>(),
                .. faction.Goods.Select(building => new FactView(null, new Topic.OfBuilding(building), null, reading.BuildingName(building), Line.Of("things/likes-its-goods"), null, Feel.Plain)),
                .. faction.Skills.Select(skill => new FactView(null, new Topic.OfSkill(skill), null, reading.NameOf(skill), Line.Of("things/likes-the-skill"), null, Feel.Plain)),
            ], []);
    }

    /// <summary>What it changes; for how many weeks more, and where; the quests on the board it lies on.</summary>
    public static TopicView OfCondition(Reading reading, Topic.OfCondition of)
    {
        QuestCondition condition = reading.Def(of.Condition);
        List<FactView> facts = [.. QuestBoards.ChangesOf(condition).Select(Change)];
        foreach (LyingOn one in reading.LyingOnQuests().Where(one => one.What == of.Condition))
            facts.Add(Where(reading, one) with { Number = new FactNumber.Much(Amount.Of(one.LastWeek - reading.Week() + 1)) });
        return new(of, reading.NameOf(of.Condition), Line.Of("things/condition"), null, null, facts.ToSeq(),
            reading.QuestBoardView().Notices.Where(notice => notice.Conditions.Any(on => on.What == of.Condition))
                .Select(notice => new FactView(FactSign.Quest, null, null, notice.Called, notice.Place == notice.Called ? null : notice.Place, null, Feel.Plain)).ToSeq(), []);
    }

    /// <summary>The deed, and whoever of ours has done it.</summary>
    public static TopicView OfEpithet(Reading reading, Topic.OfEpithet of) =>
        new(of, reading.NameOf(of.Epithet), Line.Of("things/epithet"), reading.WordOf(of.Epithet, "deed"), null, [], [],
            reading.Roster().Where(who => reading.EpithetsOf(who.Unit).Any(one => one.Epithet == of.Epithet)).OrderByDescending(who => who.Level).Select(who => new HolderView(who, null)).ToSeq());

    /// <summary>That every building that earns Prestige counts something of its own, and what each of them counts, with how far it is: it helps to choose which to build (D-1103 point 4793).</summary>
    public static TopicView OfOwnBonus(Reading reading, Topic.OfOwnBonus of)
    {
        FactView[] all =
        [
            .. from kind in reading.Defs<BuildingKind>()
               let own = reading.OwnBonusOf(kind.Key)
               where own is not null
               select new FactView(null, new Topic.OfBuilding(kind.Key), null, reading.BuildingName(kind.Key), own.Says(), new FactNumber.ByShare(own.Share), own.Share == Share.None ? Feel.Plain : Feel.Good, IsLocked: reading.Standing(kind.Key) is null) { IsPicked = kind.Key == of.Building },
        ];
        int half = (all.Length + 1) / 2;
        return new(of, Line.Of("things/own-bonus"), Line.Of("things/own-bonus-of"), new("things/own-bonus-says", [new("most", new Percentage(reading.The<PrestigeNumbers>().OwnBonus))]), null, all.Take(half).ToSeq(), all.Skip(half).ToSeq(), []);
    }

    private static Line NameOf(Reading reading, Key<Faction> faction) => reading.NameOf(reading.Def(faction).Country);

    private static Line Brings(StepBrings what) => Line.Of(what switch
    {
        StepBrings.Quests => "things/next-brings-quests",
        StepBrings.Somebody => "things/next-brings-somebody",
        StepBrings.Gift => "things/next-brings-a-gift",
        StepBrings.Building => "things/next-brings-a-building",
        _ => throw new ArgumentOutOfRangeException(nameof(what), what, "Nobody says what it brings."),
    });

    private static FactView Change(ChangeOnNotice change)
    {
        (FactSign sign, string says, bool isGood) = change.What switch
        {
            Changed.FoeHp => (FactSign.Hp, "things/hp-of-foes", change.By < Share.None),
            Changed.StartHp => (FactSign.Hp, "things/hp-at-the-start", change.By > Share.None),
            Changed.Reward => (FactSign.Gold, "things/all-there-is-to-win", change.By > Share.None),
            Changed.Gold => (FactSign.Gold, "things/quest-gold", change.By > Share.None),
            Changed.Favour => (FactSign.Favour, "things/thanks-in-favour", true),
            _ => throw new ArgumentOutOfRangeException(nameof(change), change.What, "No popup says what this does."),
        };
        return new(sign, null, null, Line.Of(says), null, change.What == Changed.Favour ? null : new FactNumber.ByShare(change.By), isGood ? Feel.Good : Feel.Bad);
    }

    private static FactView Where(Reading reading, LyingOn one)
    {
        Line weeks = Line.Of("things/weeks-left");
        return one switch
        {
            { Enemy: { } enemy } => new(null, new Topic.OfEnemyType(enemy), null, reading.NameOf(enemy), weeks, null, Feel.Plain),
            { Country: { } country } => new(null, new Topic.OfFaction(reading.FactionOf(country)), null, reading.NameOf(country), weeks, null, Feel.Plain),
            { Land: { } land } => new(FactSign.Weeks, null, null, reading.NameOf(land), weeks, null, Feel.Plain),
            _ => new(FactSign.Weeks, null, null, Line.Of("things/on-every-quest"), weeks, null, Feel.Plain),
        };
    }
}
