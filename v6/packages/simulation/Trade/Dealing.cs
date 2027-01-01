using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Relics;
using Misfits.Units;

namespace Misfits.Trade;

/// <summary>A side quest from outside, beside all places.</summary>
/// <param name="What">Any but a quest.</param>
public sealed record SideQuestOrder(FactionWork What)
{
    /// <summary>Surely, besides what it pays.</summary>
    public Seq<Loot> Besides { get; init; } = [];
    /// <summary>It stands so long, with this week. None: as long as any.</summary>
    public int? Weeks { get; init; }
}

/// <summary>The same, written in content.</summary>
public sealed record AddSideQuest(SideQuestOrder Order) : Effect;

/// <summary>People come with side quests.</summary>
public static class Dealing
{
    /// <summary>Nothing comes of it where nobody brings any, or where we have nothing of what it is about.</summary>
    public static void AddSideQuest(this Change change, SideQuestOrder order)
    {
        if (change.Now.OfficeNow() is { } office && CouldBe(change.Now, [order.What]).Count > 0) Deal(change, office, Board.Extra, _ => (order.What, null), order);
    }

    /// <summary>Every free place gets one.</summary>
    internal static void FillPlaces(Change change)
    {
        if (change.Now.OfficeNow() is not { } office) return;
        for (int missing = FreeOn(change.Now, Board.GoodsAndLoans); missing > 0; missing--)
        {
            Seq<FactionWork> kinds = KindsWanted(change.Now, office);
            Deal(change, office, Board.GoodsAndLoans, dice => GoodsOrLoan(change.Now, dice, kinds));
        }
        for (int missing = FreeOn(change.Now, Board.Captives); missing > 0; missing--)
            Deal(change, office, Board.Captives, dice => (FactionWork.Captive, change.Now.RollRequest(dice, 1, [])));
    }

    internal static void Add(Registry to)
    {
        to.Effect<AddSideQuest>((change, add, _, _) => change.AddSideQuest(add.Order));
        to.Check<AddSideQuest>((_, add) => add.Order.What == FactionWork.Quest ? ["a quest is no side quest."] : []);
        to.Hear<BuildingBuilt>((change, built) =>
        {
            if (change.Now.OfficeNow()?.Kind == built.Building && change.Now.RoomsOf(built.Building).Count == 1) change.Unseen(FillPlaces);
        });
        to.Hear<RelationBegan>((change, began) => change.Unseen(unseen => FirstWorkOf(unseen, began.Relation)));
    }

    /// <summary>A conflict's first work comes for sure, and where nobody here could bring it, as a quest.</summary>
    private static void FirstWorkOf(Change change, Id<Relation> id)
    {
        RelationKind relation = change.Now.Def(change.Now.Relation(id)!.Kind);
        // Those that bring quests are heard by the quest board.
        if (!relation.IsConflict || relation.Brings.Contains(FactionWork.Quest)) return;
        Building? office = change.Now.OfficeNow();
        Seq<FactionWork> can = office is null ? [] : CouldBe(change.Now, OfferedBy(change.Now, office)).Where(relation.Brings.Contains).ToSeq();
        if (can.Count == 0)
        {
            change.WorkAsQuest(id);
            return;
        }
        bool hasPlace = FreeOn(change.Now, Board.GoodsAndLoans) > 0 && KindsWanted(change.Now, office!).Any(kind => relation.Brings.Contains(kind));
        Deal(change, office!, hasPlace ? Board.GoodsAndLoans : Board.Extra, dice => (dice.Pick(can), change.Now.DealFrom(dice, id)));
    }

    private static int FreeOn(Reading reading, Board board) => reading.PlacesOn(board) - reading.SideQuests().Count(quest => quest.Board == board);

    /// <summary>Goods from the start; mercs too from some tier on.</summary>
    private static Seq<FactionWork> OfferedBy(Reading reading, Building office) =>
        office.Tier >= reading.The<TradeNumbers>().Office.LoansFrom && CanAskFor(reading, FactionWork.Loan) ? [FactionWork.Goods, FactionWork.Loan] : [FactionWork.Goods];

    /// <summary>Of two places one is always for goods and one for a loan.</summary>
    private static Seq<FactionWork> KindsWanted(Reading reading, Building office)
    {
        Seq<FactionWork> offered = OfferedBy(reading, office);
        FactionWork[] missing = reading.PlacesOn(Board.GoodsAndLoans) == 1 ? [] : [.. offered.Where(kind => !reading.SideQuests().Any(quest => quest.Board == Board.GoodsAndLoans && StandsFor(quest.Asks) == kind))];
        return missing.Length > 0 ? missing.ToSeq() : offered;

        static FactionWork StandsFor(Asked asks) => asks is AsksGoods or AsksRelic ? FactionWork.Goods : FactionWork.Loan;
    }

    /// <summary>With what a war or a pact could ask for in its place: a relic is goods too, and a captive is somebody too.</summary>
    private static Seq<FactionWork> CouldBe(Reading reading, Seq<FactionWork> kinds) =>
    [
        .. kinds.Where(kind => CanAskFor(reading, kind)),
        .. kinds.Contains(FactionWork.Goods) && CanAskFor(reading, FactionWork.Relic) ? [FactionWork.Relic] : Seq<FactionWork>.Empty,
        .. kinds.Contains(FactionWork.Loan) && CanAskFor(reading, FactionWork.Captive) ? [FactionWork.Captive] : Seq<FactionWork>.Empty,
    ];

    private static bool CanAskFor(Reading reading, FactionWork kind) => kind switch
    {
        FactionWork.Relic => reading.Relics().Count > 0,
        FactionWork.Captive => reading.MaySellCaptives() && reading.Captives().Count > 0,
        FactionWork.Loan => reading.Mercs().Count > 0,
        _ => true,
    };

    private static (FactionWork, Deal?) GoodsOrLoan(Reading reading, Dice dice, Seq<FactionWork> kinds)
    {
        Seq<FactionWork> could = CouldBe(reading, kinds);
        Deal? deal = reading.RollRequest(dice, reading.PlacesOn(Board.GoodsAndLoans), could);
        return (deal?.Of is { } relation ? dice.Pick(could.Where(reading.Def(reading.Relation(relation)!.Kind).Brings.Contains).ToSeq()) : dice.Pick(kinds), deal);
    }

    private static void Deal(Change change, Building office, Board board, Func<Dice, (FactionWork What, Deal? Deal)> choose, SideQuestOrder? order = null)
    {
        Id<SideQuest> id = change.NewId<SideQuest>();
        Dice dice = change.Dice("a side quest", id.Number);
        (FactionWork what, Deal? deal) = choose(dice);
        SideQuest made = new Writer(change.Now, office, dice, deal).Write(id, board, what);
        change.Put(TradeState.SideQuests, id, order is null ? made : made with { Loot = [.. made.Loot, .. order.Besides], LastWeek = order.Weeks is { } weeks ? made.Week + weeks - 1 : made.LastWeek });
        change.Tell(new SideQuestCame(id));
    }
}
