using Misfits.Core;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Factions;

/// <param name="WorkForFavour">What a point of favour is worth, in a week's work.</param>
/// <param name="Decay">How much favour goes in a week: along straight lines from one point to the next. What the first one has never goes.</param>
/// <param name="OtherEnvoy">So much favour it costs to be sent another envoy.</param>
/// <param name="Lanes">What favour brings by and by.</param>
/// <param name="Leaning">Whatever a faction likes comes so many times as often as anything else.</param>
/// <param name="FromNowhere">So many of all people come from no faction.</param>
/// <param name="ClearSky">So often there is no weather round the fort worth a word.</param>
/// <param name="Deals">What they ask of us.</param>
/// <param name="Odd">Quests on which nobody is of much use but who has the answer.</param>
/// <param name="Between">Their wars and pacts.</param>
/// <param name="FavourRow">In place of loot, a deal may pay favour.</param>
/// <param name="Says">What is said as they leave on such a quest.</param>
public sealed record FactionNumbers(
    Key<FactionNumbers> Key,
    [property: FromBalance] Share WorkForFavour,
    [property: FromBalance] Seq<DecayPoint> Decay,
    Amount OtherEnvoy,
    LaneNumbers Lanes,
    int Leaning,
    Share FromNowhere,
    Share ClearSky,
    DealNumbers Deals,
    OddNumbers Odd,
    BetweenNumbers Between,
    FavourRow FavourRow,
    TheirOwn Says) : IRow<FactionNumbers>;

/// <summary>What somebody in the squad says as they leave on a faction's quest.</summary>
/// <param name="OwnPeople">It is for their own people.</param>
/// <param name="AtOdds">It is for a faction that is in a conflict with their own people.</param>
/// <param name="Side">It is for one side of a conflict, and nobody of them is of either.</param>
public sealed record TheirOwn(Key<Moment> OwnPeople, Key<Moment> AtOdds, Key<Moment> Side);

/// <param name="GiftWeeks">A gift is worth so many weeks of its step.</param>
/// <param name="PeopleWeeks">So long until somebody comes, or a blueprint.</param>
/// <param name="PeopleBonus">Whom they send is so much better than what the favour is worth.</param>
/// <param name="HeadStart">So much of the very first reward is there already.</param>
/// <param name="Recruits">How often they send a recruit,</param>
/// <param name="Captives">and how often a captive. Which of them they rather give weighs as all they like.</param>
/// <param name="Blueprint">So surely the next is a blueprint, while one is missing.</param>
public sealed record LaneNumbers(int GiftWeeks, int PeopleWeeks, Share PeopleBonus, Share HeadStart, int Recruits, int Captives, Share Blueprint);

/// <param name="Quests">So surely a quest is some faction's, once all together have enough shares.</param>
/// <param name="Requests">The same of a request.</param>
/// <param name="EnoughShares">With fewer it is as much less likely.</param>
/// <param name="QuestPays">What a quest pays in favour on top, of its worth.</param>
/// <param name="RequestPays">What a request pays, of its bonus.</param>
public sealed record DealNumbers(Share Quests, Share Requests, int EnoughShares, Share QuestPays, Share RequestPays);

/// <param name="Comes">Of all their quests, so many are odd.</param>
/// <param name="Pays">Of what it would.</param>
/// <param name="Damage">What everybody does of theirs,</param>
/// <param name="WithSkill">and so many times that who has the skill it asks for,</param>
/// <param name="OfPeople">or is of their people.</param>
/// <param name="PaysFavour">In place of what a quest pays.</param>
public sealed record OddNumbers(Share Comes, Share Pays, Share Damage, Share WithSkill, Share OfPeople, Share PaysFavour);

/// <param name="Brews">So surely, each week, two of them fall out or come together.</param>
/// <param name="Most">But not with so many wars and pacts at once.</param>
/// <param name="Ahead">After the week that comes, so many until it begins.</param>
/// <param name="Shortest">In weeks.</param>
/// <param name="Work">So much work comes of each in a week.</param>
public sealed record BetweenNumbers(Share Brews, int Most, int Ahead, int Shortest, int Longest, Share Work);

public sealed record FavourRow(Amount Weight, Key<Rarity> Rarity);

/// <summary>What only the factions give, always for one of the skills they like.</summary>
/// <param name="Weight">Beside the game's own rows.</param>
public sealed record TheirRow(Key<TheirRow> Key, [property: FromBalance] Amount Weight, HoldsItem Holds) : IRow<TheirRow>;
