using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Stock;

namespace Misfits.Quests;

/// <summary>A card that has its place gets everything else: foes, what it is worth, the checks and the rooms.</summary>
internal sealed class Filling(Reading reading, Draft card)
{
    private readonly QuestNumbers _numbers = reading.The<QuestNumbers>();
    private readonly QuestShape _shape = card.Shape;
    private readonly Dice _dice = card.Dice;

    /// <summary>A fight or a check, before anybody knows its room.</summary>
    /// <param name="Fight">Its number from 1. None: a check.</param>
    private sealed record Stop(int? Fight);

    public Quest Fill(Id<Quest> id)
    {
        Seq<LyingOn> lying = reading.LyingOnQuests().Where(one => reading.Touches(one, card.Place, card.Origin)).ToSeq();
        QuestCondition[] conditions = [.. lying.Select(one => reading.Def(one.What))];
        int fights = _dice.Pick(_shape.Fights), checks = _dice.Pick(_shape.Checks);
        Share chance = _numbers.Chance.Throw(_dice);
        Seq<Stop> way = WayWith(fights, checks);
        Seq<Foe>[] foes = [.. Enumerable.Range(1, fights).Select(number =>
            reading.DealFoes(_dice, new(card.Place.Enemy, card.Difficulty, card.Level, card.Size, number, fights, HasElite: number < fights && _dice.Chance(_shape.Elites), chance)))];

        Amount work = reading.WorkOnQuest(card.Level);
        Share besides = conditions.Aggregate(Share.All, (sum, one) => sum + one.Reward) * chance * card.Wish.Pays;
        Amount budget = reading.BudgetOf(_shape, card.Size, work, checks - 1, besides);
        (Loot prize, Amount gold, Seq<Loot> treasure) = Divide(budget);

        return new(id, card.Origin, card.Difficulty, card.Level, card.Size, card.Place.Key, conditions.Select(one => one.Weather).OfType<Key<Weather>>().Cast<Key<Weather>?>().FirstOrDefault() ?? card.Weather,
            conditions.Select(one => one.Hour).FirstOrDefault(hour => hour is not null) ?? card.Hour, work, budget, Rooms(way, foes, prize, gold, treasure), card.LastWeek)
        {
            Mods = [.. _shape.Mods.Select(group => _dice.Pick([.. reading.Defs<FoeMod>().Where(mod => mod.Group == group)]).Key), .. card.Mods],
            Conditions = lying.Select(one => new OnCard(one.What, one.Favour)).ToSeq(),
            Client = card.Wish.Client,
            Odd = card.Wish.Odd,
            Says = card.Says,
            Telling = _dice.Below(Dealing.ManyNames),
        };
    }

    /// <summary>The checks lie between the fights, spread out; is there one fight, before it.</summary>
    private Seq<Stop> WayWith(int fights, int checks)
    {
        int gaps = Math.Max(1, fights - 1);
        int[] inGap = new int[gaps];
        foreach (int gap in _dice.Shuffle(Enumerable.Range(0, gaps)).Take(checks)) inGap[gap]++;
        inGap[^1] += Math.Max(0, checks - gaps);
        List<Stop> way = [];
        for (int fight = 1; fight <= fights; fight++)
        {
            bool isAfter = fights > 1;
            if (isAfter) way.Add(new(fight));
            if (fight <= gaps) way.AddRange(Enumerable.Repeat(new Stop(null), inGap[fight - 1]));
            if (!isAfter) way.Add(new(fight));
        }
        return way.ToSeq();
    }

    /// <summary>
    /// The most valuable piece of the loot is the prize, unless it is too much of the whole; from Mythic on it always is. Without any the prize is
    /// gold. The rest of the gold is for the fights, the rest of the loot for the treasure.
    /// </summary>
    private (Loot Prize, Amount Gold, Seq<Loot> Treasure) Divide(Amount budget)
    {
        Amount gold = Rounding.ToWhole(budget * _shape.Gold);
        Seq<Loot> loot = card.Loot ?? reading.Pull(_dice, reading.ByOrders(new(budget - gold, card.Difficulty, card.Level) { Own = card.Wish.Loot, Leans = card.Wish.Leans, Taste = card.Wish.Taste }));
        loot = [.. loot, .. card.Besides];
        gold += loot.OfType<HoldingLoot>().Where(one => one.What == Holdings.Gold).Aggregate(Amount.Zero, (sum, one) => sum + one.HowMuch);
        List<Loot> pieces = [.. loot.Where(one => one is not HoldingLoot { What: var what } || what != Holdings.Gold)];
        int always = reading.Def(_numbers.AlwaysPrizeFrom).Order;
        Loot? prize = pieces.Where(one => one.Rarity is { } rarity && reading.Def(rarity).Order >= always).MaxBy(reading.WorthOf)
            ?? pieces.Where(one => reading.WorthOf(one) <= budget * _numbers.PrizeMost).MaxBy(reading.WorthOf);
        if (prize is not null)
        {
            pieces.Remove(prize);
            return (prize, gold, pieces.ToSeq());
        }
        Amount instead = Rounding.ToWhole(budget * _numbers.PrizeGold);
        if (instead > gold) instead = gold;
        return (new HoldingLoot(Holdings.Gold, instead, null), gold - instead, pieces.ToSeq());
    }

    private Seq<QuestRoom> Rooms(Seq<Stop> way, Seq<Foe>[] foes, Loot prize, Amount gold, Seq<Loot> treasure)
    {
        Checks checks = new(reading, card, card.Origin == Origin.AtHome ? new RoomsAtHome(reading, _dice) : new RoomsOfPlace(card.Place, _dice), foes.Length);
        QuestRoom?[] rooms = new QuestRoom?[way.Count];
        bool isFirst = true;
        for (int at = 0; at < way.Count; at++)
        {
            if (way[at].Fight is not null) continue;
            int before = way.Take(at).Select(stop => stop.Fight).OfType<int>().LastOrDefault();
            rooms[at] = isFirst ? checks.ForPrize(prize) : checks.Hazard(before);
            isFirst = false;
        }
        Amount each = Rounding.DownToWhole(gold.Hundredths, foes.Length);
        RoomAt last = checks.Rooms.ForBoss();
        for (int at = 0; at < way.Count; at++)
            if (way[at].Fight is { } fight)
                rooms[at] = new FightRoom(fight == foes.Length ? last : checks.Rooms.ForFight(), foes[fight - 1], fight == foes.Length ? Amount.Zero : each) { IsLast = fight == foes.Length, FoeHp = checks.FoeHp[fight - 1] };
        return [.. rooms.Select(room => room!), new TreasureRoom(last, gold - each * (foes.Length - 1), treasure)];
    }
}
