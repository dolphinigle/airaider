using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Trade;

/// <summary>The Contracts Office: what people ask for, how many of them come, and how well they pay.</summary>
public static class Office
{
    /// <summary>All that stand, the oldest first.</summary>
    public static Seq<SideQuest> SideQuests(this Reading reading) => reading.Of(TradeState.SideQuests.Table).Values.ToSeq();

    public static SideQuest? SideQuest(this Reading reading, Id<SideQuest> id) => reading.Row(TradeState.SideQuests.Table, id);

    /// <summary>The one somebody is promised to: a merc for this week, a captive for good.</summary>
    public static SideQuest? SideQuestOf(this Reading reading, Id<Unit> unit) => reading.Of(TradeState.SideQuests.Table).Values.FirstOrDefault(quest => quest.Who == unit);

    public static SideQuest? SideQuestOf(this Reading reading, Id<Relics.Relic> relic) => reading.Of(TradeState.SideQuests.Table).Values.FirstOrDefault(quest => quest.Relic == relic);

    /// <summary>How many can hang there at once, beside those that came for one time alone.</summary>
    public static int PlacesOn(this Reading reading, Board board) => board switch
    {
        _ when reading.OfficeNow() is null => 0,
        Board.Captives when !reading.MaySellCaptives() => 0,
        Board.Extra => 0,
        _ => 1 + reading.Able<MoreSideQuests>().Count(more => more.Ability.Board == board),
    };

    /// <summary>There is somewhere to keep them and somebody to make them obey: only then does anybody ask for one, whatever for.</summary>
    internal static bool MaySellCaptives(this Reading reading) => reading.Able<TemptsCaptiveBuyers>().Count > 0 && reading.AllPens() > 0;

    /// <summary>In gold, what a side quest that comes now pays beyond what it takes: more, the better the office is for the level of the world.</summary>
    public static Amount BonusNow(this Reading reading) => reading.OfficeNow() is { } office ? BonusOf(reading, office).ToWhole() : Amount.Zero;

    internal static Building? OfficeNow(this Reading reading) => reading.Able<BringsSideQuests>() is [var office, ..] ? office.Building : null;

    internal static Unrounded BonusOf(Reading reading, Building office)
    {
        int level = reading.WorldLevel();
        Seq<Amount> bonus = reading.The<TradeNumbers>().Bonus;
        return Unrounded.Of(bonus[Math.Clamp(level, 1, bonus.Count) - 1]) * reading.AgainstExpected(office.Kind, level) * Unrounded.Of(reading.The<StockNumbers>().GoldForWork);
    }
}
