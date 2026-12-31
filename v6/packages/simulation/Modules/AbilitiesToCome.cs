using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Modules;

// What buildings and upgrades can do in systems still to be built. Each record moves into its own module when that is written (NotBuiltYet).

// Work
/// <summary>It has tiles, each for a good.</summary>
internal sealed record MakesGoods : Ability;
/// <summary>What is done here keeps the thralls in hand.</summary>
internal sealed record GivesControl : Ability;
/// <summary>Whoever lies here loses a wound a week, for its fee.</summary>
internal sealed record Heals : Ability;

// Prestige
internal sealed record GivesPrestige(Seq<Amount> ByTier) : Ability;
/// <summary>What is done here is Prestige; and the more there is of what it counts, the better it works.</summary>
internal sealed record EarnsPrestige(Counted Counts) : Ability;
internal enum Counted { Epithets, EnemiesBeaten, PlacesWon, CuriosMet, GoodsMade, Blueprints, TraitsMet, ItemsGained, PrestigeInUse, MoraleOrTerror }

// Training
internal sealed record Teaches(Standing Whom, int Places) : Ability;

// Captives
internal sealed record HoldsCaptives(int Each) : Ability;
internal sealed record TrainsCaptives : Ability;

// Vacation
/// <summary>How many places there are at each tier.</summary>
internal sealed record GivesVacation(Seq<int> ByTier) : Ability;
internal sealed record TakesThrallsOnVacation : Ability;
/// <summary>From this tier on, whoever is idle and not on vacation uses less as well.</summary>
internal sealed record SparesTheIdle(int FromTier) : Ability;

// Retirement
/// <summary>How many of those who retired it keeps track of, at each tier.</summary>
internal sealed record KeepsRetired(Seq<int> ByTier) : Ability;

// Finds
internal sealed record FindsRecruits : Ability;
internal sealed record FindsCaptives : Ability;
/// <summary>A notice that asks for one skill.</summary>
internal sealed record AsksForSkill : Ability;
/// <summary>A notice that asks for peoples and genders, and how surely one of them comes.</summary>
internal sealed record AsksForPeople(Share Surely) : Ability;

// Quests
internal sealed record OpensBoard : Ability;
internal sealed record OffersQuests(Difficulty Difficulty) : Ability;
internal enum Difficulty { Easy, Medium, Hard, Nightmare }
/// <summary>Kinds of reward the player wants come this many times as often.</summary>
internal sealed record AimsReward(int Times) : Ability;
/// <summary>One kind of reward the player doesn't want comes only this often.</summary>
internal sealed record ShunsReward(Share Times) : Ability;

// Items and Relics
internal sealed record OpensInventory : Ability;
internal sealed record OpensBattleItems : Ability;
internal sealed record OpensRelics : Ability;
internal sealed record CombinesRelics : Ability;

// Trade
/// <summary>Goods up to its own tier.</summary>
internal sealed record SellsGoods : Ability;
internal sealed record SellsInWinter(int TimesPrice) : Ability;
internal sealed record DealsRequests : Ability;
/// <summary>One more request of this kind at a time.</summary>
internal sealed record MoreRequests(RequestKind Kind) : Ability;
internal enum RequestKind { GoodsAndLoans, Captives }
/// <summary>Requests for captives come only while it stands.</summary>
internal sealed record OpensCaptiveRequests : Ability;
internal sealed record SellsCaptives : Ability;

// Factions
internal sealed record MeetsFactions : Ability;
