using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>
/// What an event does. No row says how much: its stars do, by one table (Events.md rules 11 and 12). What the fact behind it brings anyway, the
/// first gift of a faction or the card of a raid, doesn't stand here.
/// </summary>
public abstract record Outcome;

public enum Way { Up, Down }

public enum Pace { Free, Faster, Slower }

public enum Affects { A, B, AAndB, Mercs, Thralls, Squad, Guards, Everybody }

public sealed record MovesGold(Way Way) : Outcome;

public sealed record MovesGood(Key<Good> Good, Way Way) : Outcome;

/// <summary>Raiders nobody has beaten take this first, and only the rest in gold.</summary>
public sealed record RaidersTake(Key<Good> Good) : Outcome;

public sealed record MovesWork(Affects Of, Way Way) : Outcome;

public sealed record MovesOutput(Key<BuildingKind> Of, Way Way) : Outcome;

public sealed record MovesNeed(Key<Need> Need, Pace Pace) : Outcome;

public sealed record MovesMorale(Affects Of, Way Way) : Outcome;

public sealed record MovesTerror(Affects Of, Way Way) : Outcome;

/// <summary>These two become friends, rivals or lovers.</summary>
public sealed record TiesThem(Relations.Bond As) : Outcome;

/// <summary>They learn something.</summary>
public sealed record TeachesThem : Outcome
{
    /// <summary>None: everybody who knows the skill.</summary>
    public Affects? Of { get; init; }
    /// <summary>None: the main skill of each.</summary>
    public Key<Skill>? Skill { get; init; }
    /// <summary>Only those of this people among them.</summary>
    public Key<People>? People { get; init; }
}

/// <summary>The training of all captives.</summary>
public sealed record MovesTraining(bool Sooner) : Outcome;

public sealed record MovesRecoveryOf(Affects Of, bool Sooner) : Outcome;

/// <summary>One of them is hurt. How badly says what the event is worth (rule 13).</summary>
public sealed record HurtsThem(Affects Of) : Outcome;

/// <summary>One wound of a merc or a thrall is gone, any that anybody has as likely as another (point 4329).</summary>
public sealed record HealsSomebody : Outcome;

/// <summary>There is a wound that could be healed.</summary>
public sealed record SomebodyIsHurt : Condition;

/// <summary>A find of the event's stars, unopened.</summary>
public sealed record BringsFind(FindKind Kind) : Outcome
{
    public Key<People>? People { get; init; }
    public Key<Faction>? From { get; init; }
    public bool IsSomebody => Kind is FindKind.Recruit or FindKind.Captive;
    /// <summary>The skill they surely have, with the event's stars, is one of these. None: any.</summary>
    public Seq<Key<Skill>> OneOf { get; init; } = [];
}

/// <param name="Skill">None: it is thrown.</param>
public sealed record BringsItem(Key<ItemKind> Kind, Key<Skill>? Skill = null) : Outcome
{
    /// <summary>None: the event's.</summary>
    public Star? Star { get; init; }
}

public enum AnyFaction { Any, OfOurLand }

public sealed record MovesFavour(Way Way) : Outcome
{
    public Key<Faction>? Of { get; init; }
    /// <summary>Where none is named.</summary>
    public AnyFaction? OrOf { get; init; }
}

/// <summary>What the quest the squad goes on this week pays.</summary>
public sealed record MovesQuestPay(Way Way) : Outcome;

/// <summary>That quest's foes are stronger.</summary>
public sealed record HardensQuest : Outcome;

/// <summary>It lies on all quests, or on those in such a land, against this enemy, or in this country.</summary>
public sealed record LaysOnQuests(Key<QuestCondition> What) : Outcome
{
    public Key<LandKind>? Land { get; init; }
    public Key<EnemyKind>? Enemy { get; init; }
    public Key<Country>? Country { get; init; }
}

/// <summary>All new cards of the week come from it.</summary>
public sealed record FillsBoard(Key<Faction> From) : Outcome;

public enum Prize { Gold, Relic, Chest, Captive, Good, Ordinary }

/// <summary>One more card on the board.</summary>
public sealed record BringsQuest(Prize Prize) : Outcome
{
    public Key<Good>? Good { get; init; }
}

/// <summary>Half of every good that meets the need at four stars, nine tenths at five.</summary>
public sealed record RuinsGoodsOfNeed(Key<Need> Need) : Outcome;

/// <summary>The same of every good made there.</summary>
public sealed record RuinsGoodsOfBuilding(Key<BuildingKind> Building) : Outcome;
