using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Modules;

// What buildings and upgrades can do in systems still to be built. Each record moves into its own module when that is written (NotBuiltYet).

// Prestige
internal sealed record GivesPrestige(Seq<Amount> ByTier) : Ability;
/// <summary>What is done here is Prestige; and the more there is of what it counts, the better it works.</summary>
internal sealed record EarnsPrestige(Counted Counts) : Ability;
internal enum Counted { Epithets, EnemiesBeaten, PlacesWon, CuriosMet, GoodsMade, Blueprints, TraitsMet, ItemsGained, PrestigeInUse, MoraleOrTerror }

// Retirement
/// <summary>How many of those who retired it keeps track of, at each tier.</summary>
internal sealed record KeepsRetired(Seq<int> ByTier) : Ability;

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
