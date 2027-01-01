using Misfits.Calendar;
using Misfits.Core;
using Misfits.Quests;

namespace Misfits.Factions;

/// <summary>Whether a quest or a request is a faction's, whose, and what it pays them in favour.</summary>
public static class Deals
{
    /// <summary>One that asks something of us by its favour, or by its wars and pacts.</summary>
    /// <param name="places">So many of these can come this week: what a war brings is spread over them.</param>
    /// <param name="can">What such a one can be.</param>
    public static Deal? RollRequest(this Reading reading, Dice dice, int places, Seq<FactionWork> can) => Roll(reading, dice, reading.The<FactionNumbers>().Deals.Requests, places, can);

    /// <summary>What the conflicts bring for sure that began this week, one each.</summary>
    public static Seq<Deal> OpeningDeals(this Reading reading, Dice dice, Seq<FactionWork> can) =>
        (from relation in reading.Relations()
         where relation.FirstWeek == reading.Week() && reading.Def(relation.Kind).IsConflict && reading.Def(relation.Kind).Brings.Any(can.Contains)
         select reading.DealFrom(dice, relation.Id)).ToSeq();

    /// <summary>Work of this war or pact, whichever side asks.</summary>
    public static Deal DealFrom(this Reading reading, Dice dice, Id<Relation> id) => reading.Relation(id) is { } relation ? new(dice.Pick([relation.A, relation.B])) { Of = id } : throw new InvalidOperationException($"{id} is no relation.");

    /// <summary>What it pays in favour, once it is known what it is worth.</summary>
    /// <param name="gold">Of this,</param>
    /// <param name="part">this much.</param>
    public static Deal WithPay(this Reading reading, Deal deal, Amount gold, Share part)
    {
        Unrounded points = Unrounded.Of(gold) * part / Unrounded.Of(Favour.Worth(reading));
        return deal with
        {
            Pays = reading.RunningOf(deal.Faction) is { } relation && reading.Def(relation.Kind) is var kind
            ? [new(deal.Faction, (points * kind.PaysThem).ToTenth()), new(relation.OtherThan(deal.Faction), (points * kind.PaysOther).ToTenth())]
            : [new(deal.Faction, points.ToTenth())],
        };
    }

    public static void PayFavour(this Change change, Deal deal, Line why)
    {
        foreach (FavourChange one in deal.Pays) change.AddFavour(one.Faction, one.By, why);
    }

    public static Deal? DealOf(this Reading reading, Id<Quest> quest) => reading.Row(FactionState.Quests.Table, quest);

    /// <summary>How likely a quest is some faction's, but for wars and pacts.</summary>
    internal static Share OddsOf(this Reading reading, Share atMost)
    {
        int enough = reading.The<FactionNumbers>().Deals.EnoughShares, shares = reading.Defs<Faction>().Sum(faction => reading.StepOf(faction.Key).Shares);
        return new(Rounding.Divide((Int128)atMost.Parts * Math.Min(shares, enough), enough));
    }

    internal static Deal? Roll(Reading reading, Dice dice, Share atMost, int places, Seq<FactionWork> can)
    {
        if (!reading.FactionsAreOpen()) return null;
        // One throw for all, so that no war makes the ordinary ones rarer.
        long thrown = dice.Below(Share.Whole) - reading.OddsOf(atMost).Parts;
        if (thrown < 0) return new(ByShares(reading, dice));
        Share each = new(Math.Min(Share.Whole, Rounding.Divide(reading.The<FactionNumbers>().Between.Work.Parts, Math.Max(1, places))));
        foreach (Relation relation in reading.Relations().Where(relation => relation.IsRunning && reading.Def(relation.Kind).Brings.Any(can.Contains)))
        {
            Key<Faction>[] sides = [.. new[] { relation.A, relation.B }.Where(side => reading.Def(relation.Kind).IsConflict || reading.StepOf(side).Shares > 0)];
            if (sides.Length == 0) continue;
            if ((thrown -= each.Parts) < 0) return new(dice.Pick(sides)) { Of = relation.Id };
        }
        return null;
    }

    /// <summary>One that asks things of us; does none yet, one of those that like us most.</summary>
    internal static Key<Faction> ByShares(Reading reading, Dice dice)
    {
        Key<Faction>[] all = [.. reading.Defs<Faction>().Select(faction => faction.Key)];
        if (all.Any(faction => reading.StepOf(faction).Shares > 0)) return dice.Pick(all, faction => reading.StepOf(faction).Shares);
        Amount most = all.Max(reading.FavourOf);
        return dice.Pick([.. all.Where(faction => reading.FavourOf(faction) == most)]);
    }
}
