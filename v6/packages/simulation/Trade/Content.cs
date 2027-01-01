using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Trade;

/// <summary>Goods up to its own tier.</summary>
public sealed record SellsGoods : Ability;

/// <summary>Also while the Market would be shut, for so many times the price.</summary>
public sealed record SellsInWinter(int TimesPrice) : Ability;

/// <summary>People come here with side quests.</summary>
public sealed record BringsSideQuests : Ability;

/// <summary>One more of these at a time.</summary>
public sealed record MoreSideQuests(Board Board) : Ability;

/// <summary>People ask for captives only while it stands.</summary>
public sealed record TemptsCaptiveBuyers : Ability;

public sealed record SellsCaptives : Ability;

/// <summary>Where a side quest hangs. Each has its own places.</summary>
public enum Board
{
    GoodsAndLoans,
    Captives,
    /// <summary>Beside them all, for this one alone.</summary>
    Extra,
}

/// <param name="Bonus">What a side quest pays beyond what it takes, in a week's work of a beginner, when the world is of level 1, 2 ... Past its end it stays.</param>
/// <param name="Markup">What a good of each tier costs at the Market, of its worth.</param>
/// <param name="GoodsPay">What people pay for it, of its worth.</param>
public sealed record TradeNumbers(
    Key<TradeNumbers> Key,
    StallNumbers Stall,
    OfficeNumbers Office,
    CaptiveBuyers Captives,
    [property: FromBalance] Seq<Amount> Bonus,
    [property: FromBalance] Seq<Share> Markup,
    [property: FromBalance] Seq<Share> GoodsPay) : IRow<TradeNumbers>;

/// <param name="FromStart">Sold before the fort has ever made any.</param>
/// <param name="Shut">The season in which nobody comes.</param>
/// <param name="SaidAhead">So many weeks before.</param>
/// <param name="StoresFor">To stock up is to buy what so many weeks need.</param>
public sealed record StallNumbers(Seq<Key<Good>> FromStart, Key<Season> Shut, int SaidAhead, int StoresFor);

/// <param name="Weeks">So long a side quest stands, with its first week,</param>
/// <param name="MoreOrLess">or up to so many more or fewer.</param>
/// <param name="LettingGo">In gold.</param>
/// <param name="LoansFrom">The tier from which people ask for mercs.</param>
/// <param name="AboveOurs">So often they ask for one level more than our merc has.</param>
/// <param name="PaysAs">Its loot is that of such a quest, and so is the part of it that is gold.</param>
public sealed record OfficeNumbers(int Weeks, int MoreOrLess, Amount LettingGo, int LoansFrom, Share AboveOurs, Key<Difficulty> PaysAs);

/// <param name="Never">A skill nobody wants in a captive.</param>
/// <param name="Least">The fewest stars they ask for,</param>
/// <param name="Most">and the most, by the tier of what the world has.</param>
/// <param name="LikeOurs">So often it is somebody like one of our captives.</param>
/// <param name="Choosy">So often they ask for something besides the skill.</param>
/// <param name="Pays">Of a captive's price,</param>
/// <param name="ChoosyPays">and if they are choosy.</param>
public sealed record CaptiveBuyers(Key<Skill> Never, Star Least, Seq<Star> Most, Share LikeOurs, Share Choosy, Share Pays, Share ChoosyPays);
