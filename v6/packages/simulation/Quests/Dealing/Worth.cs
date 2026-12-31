using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Stock;
using Misfits.Work;

namespace Misfits.Quests;

/// <summary>What a quest is worth, by the work of those it takes.</summary>
internal static class Worth
{
    /// <summary>What one of the squad gets done in such a week. The War Room is the building they work in: is it behind what is expected at that level, it is less.</summary>
    public static Amount WorkOnQuest(this Reading reading, int level) =>
        reading.Able<OpensBoard>() is [var room, ..] ? reading.OrdinaryWorkAt(level) * reading.AgainstExpected(room.Building.Kind, level) : reading.OrdinaryWorkAt(level);

    /// <summary>In whole gold: what the squad and its battle items are worth, so many times, and a little more or less for its hazards.</summary>
    public static Amount BudgetOf(this Reading reading, QuestShape shape, int size, Amount work, int hazards, Share besides)
    {
        Share pack = shape.Pack.Aggregate(Share.None, (sum, tier) => sum + reading.The<ItemNumbers>().BattleItemWork[tier - 1]);
        Unrounded weeks = Unrounded.Of(size) + Unrounded.Of(pack) / reading.Raise(ItemsModule.BattleItemUpkeep, Share.All).Total;
        Unrounded gold = weeks * Unrounded.Of(work) * Unrounded.Of(reading.The<StockNumbers>().GoldForWork) * shape.Pays * reading.ForHazards(shape, hazards) * besides;
        return Rounding.ToWhole(gold.ToAmount());
    }

    /// <summary>A hazard counts as so much of an ordinary fight. Quests with as many as usual are paid as usual.</summary>
    private static Share ForHazards(this Reading reading, QuestShape shape, int hazards)
    {
        FoeNumbers foes = reading.The<FoeNumbers>();
        Time last = reading.Def(new Key<Difficulty>(shape.Key.Name)).LastLength;
        // Twice each middle, so that it stays whole.
        long fights = foes.Length.Milliseconds * (Twice(shape.Fights) - 2) + last.Milliseconds * 2, usual = Twice(shape.Checks) - 2;
        Unrounded each = Unrounded.Of(foes.Length.Milliseconds) * new Share((shape.Hazards.From + shape.Hazards.Until).Parts / 2);
        return ((Unrounded.Of(fights) + each * Unrounded.Of(2 * hazards)) / (Unrounded.Of(fights) + each * Unrounded.Of(usual))).ToShare();

        static int Twice(Seq<int> evenly) => evenly.Min() + evenly.Max();
    }
}
