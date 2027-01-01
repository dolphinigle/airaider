using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Factions;

/// <summary>The quests that factions bring.</summary>
public static class TheirQuests
{
    private static readonly Seq<FactionWork> Quest = [FactionWork.Quest];

    /// <summary>Every new card of this week's board comes from them.</summary>
    public static void AllQuestsFrom(this Change change, Key<Faction> faction) => change.Set(FactionState.Board, change.Now.Of(FactionState.Board.Part) with { All = faction });

    /// <summary>A conflict's first work comes as one more quest, since nobody here could bring it otherwise.</summary>
    public static void WorkAsQuest(this Change change, Id<Relation> id)
    {
        Dice dice = change.Dice("work as a quest", id.Number);
        Deal deal = change.Now.DealFrom(dice, id);
        Id<Quest> quest = change.AddCard(new(Origin.Outside, 1) { Difficulty = change.Now.CardsToDeal()[0], Wish = WishOf(change.Now, dice, deal) });
        change.KeepDeal(quest, deal);
    }

    /// <summary>This week or, if the board is dealt, next week.</summary>
    internal static void SureQuestFrom(this Change change, Key<Faction> faction) =>
        change.Set(FactionState.Board, change.Now.Of(FactionState.Board.Part) is var board ? board with { Sure = [.. board.Sure, faction] } : board);

    /// <summary>Before the board is dealt: which of its cards are a faction's, and what those are to be like.</summary>
    internal static void Wish(Change change)
    {
        if (!change.Now.FactionsAreOpen()) return;
        NextBoard board = change.Now.Of(FactionState.Board.Part);
        Dice dice = change.Dice("quests of factions", change.Now.Week());
        int cards = change.Now.CardsToDeal().Count;
        Deal[] sure = board.All is { } all ? [.. Enumerable.Repeat(new Deal(all), cards)] : [.. change.Now.OpeningDeals(dice, Quest), .. board.Sure.Select(faction => new Deal(faction))];
        if (sure.Length == 0 && !board.HadFirst) sure = [new(Deals.ByShares(change.Now, dice))];

        ImmutableSortedDictionary<int, Deal>.Builder wished = ImmutableSortedDictionary.CreateBuilder<int, Deal>();
        for (int card = 0; card < cards; card++)
        {
            if ((card < sure.Length ? sure[card] : Deals.Roll(change.Now, dice, change.Now.The<FactionNumbers>().Deals.Quests, cards, Quest)) is not { } deal) continue;
            wished.Add(card, deal);
            change.Wish(card, WishOf(change.Now, dice, deal));
        }
        change.Set(FactionState.Board, NextBoard.New with { HadFirst = board.HadFirst || wished.Count > 0, Wished = wished.ToImmutable() });
    }

    internal static void Add(Registry to)
    {
        to.Hear<BoardDealt>((change, dealt) =>
        {
            NextBoard board = change.Now.Of(FactionState.Board.Part);
            foreach (Quests.CardDealt card in dealt.Cards)
                if (card.Wish is { } number && board.Wished.TryGetValue(number, out Deal? deal)) change.KeepDeal(card.Quest, deal);
            if (board.Wished.Count > 0) change.Set(FactionState.Board, board with { Wished = NextBoard.New.Wished });
        });
        to.Hear<SquadLeft>((change, left) =>
        {
            if (change.Now.DealOf(left.Quest.Id) is { } deal && WhoSpeaksUp(change.Now, deal, left.Squad.Select(walker => walker.Unit).ToSeq()) is var (unit, says)) change.HasSomethingToSay(unit, says);
        });
        to.Hear<QuestGone>((change, gone) =>
        {
            if (gone.How == Ending.Won) PayFor(change, gone.Quest);
            if (change.Now.DealOf(gone.Quest.Id) is not null) change.Drop(FactionState.Quests, gone.Quest.Id);
        });
    }

    /// <summary>The first whom it touches: it is for their own people or against them. Else the one in front, when it takes a side.</summary>
    private static (Id<Unit> Unit, Key<Moment> Says)? WhoSpeaksUp(Reading reading, Deal deal, Seq<Id<Unit>> squad)
    {
        TheirOwn says = reading.The<FactionNumbers>().Says;
        foreach (Id<Unit> unit in squad)
            if (reading.TieTo(unit, deal.Faction) is not Tie.None and var tie) return (unit, tie == Tie.Own ? says.OwnPeople : says.AtOdds);
        return reading.TakesSide(deal) is null ? null : (squad[0], says.Side);
    }

    /// <summary>The conflict it was brought by.</summary>
    private static Id<Relation>? TakesSide(this Reading reading, Deal deal) =>
        deal.Of is { } of && reading.Relation(of) is { } relation && reading.Def(relation.Kind).IsConflict ? of : null;

    /// <summary>Whoever asked for it, and the faction whose country it was in while that counted more.</summary>
    private static void PayFor(Change change, Quest quest)
    {
        Line why = Line.Of("factions/quest-won", ("quest", change.Now.CalledOf(quest)));
        if (change.Now.DealOf(quest.Id) is { } deal)
        {
            change.PayFavour(deal, why);
            if (change.Now.TakesSide(deal) is { } of) change.Tell(new SideTaken(deal.Faction, of));
        }
        Key<Faction> there = change.Now.FactionOf(change.Now.Def(quest.Place).Country);
        foreach (OnCard one in quest.Conditions.Where(one => one.Favour > Amount.Zero)) change.AddFavour(there, one.Favour, why);
    }

    /// <summary>Only a card that is dealt has a worth.</summary>
    private static void KeepDeal(this Change change, Id<Quest> id, Deal deal)
    {
        FactionNumbers numbers = change.Now.The<FactionNumbers>();
        Quest quest = change.Now.Quest(id)!;
        change.Put(FactionState.Quests, id, change.Now.WithPay(deal, quest.Budget, quest.Odd is null ? numbers.Deals.QuestPays : numbers.Odd.PaysFavour));
    }

    /// <summary>Soldiers who collect what we owe. Against some of them, as against any other of its foes, hardly anything helps but one answer.</summary>
    public static QuestWish WishOfCollectors(this Reading reading, Dice dice, Key<Faction> faction) =>
        new() { Against = reading.Def(faction).AsEnemies, Odd = dice.Chance(reading.The<FactionNumbers>().Odd.Comes) ? OddOf(reading, dice, reading.Def(faction)) : null };

    private static QuestWish WishOf(Reading reading, Dice dice, Deal deal)
    {
        FactionNumbers numbers = reading.The<FactionNumbers>();
        Faction faction = reading.Def(deal.Faction);
        Key<Faction>? foe = reading.RunningOf(faction.Key) is { } relation && reading.Def(relation.Kind).IsWar ? relation.OtherThan(faction.Key) : null;
        Odd? odd = dice.Chance(numbers.Odd.Comes) ? OddOf(reading, dice, faction) : null;
        return new()
        {
            Against = foe is { } enemy ? reading.Def(enemy).AsEnemies : null,
            NeverAgainst = foe is null ? faction.AsEnemies : null,
            Skills = faction.Skills,
            Loot = reading.LootOf(faction.Key, isDeal: true),
            Leans = reading.LeansOf(faction.Key),
            Taste = reading.TasteOf(faction.Key),
            Pays = odd is null ? Share.All : numbers.Odd.Pays,
            Client = new(faction.Country, dice.Pick(Enum.GetValues<Gender>())),
            Odd = odd,
        };
    }

    /// <summary>Its answer is a skill that is not for fighting, or to be of their people. What they like is asked for more often.</summary>
    private static Odd OddOf(Reading reading, Dice dice, Faction faction)
    {
        FactionNumbers numbers = reading.The<FactionNumbers>();
        Key<Skill>?[] answers = [null, .. reading.Defs<Skill>().Where(skill => skill.Group != SkillGroup.Combat).Select(skill => (Key<Skill>?)skill.Key)];
        return dice.Pick(answers, skill => skill is null || faction.Skills.Contains(skill.Value) ? numbers.Leaning : 1) is { } asked
            ? new(numbers.Odd.Damage, numbers.Odd.WithSkill) { Skill = asked }
            : new(numbers.Odd.Damage, numbers.Odd.OfPeople) { People = faction.People };
    }
}
