using System.Diagnostics;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>
/// A whole quest as it is watched: who leaves, each stop, and how they come home. It is made when the week is over, out of what was told then, so it can be
/// played, skipped or played again and nothing in the game hangs on it.
/// </summary>
/// <param name="Called">What the quest is called; <paramref name="Place"/> is where it leads.</param>
/// <param name="Picture">What the place's pictures begin with, and its music goes by: "q108".</param>
/// <param name="Squad">Front to back, as everywhere here.</param>
/// <param name="Answers">What is said to the envoy.</param>
public sealed record QuestShow(Quest Quest, Line Called, Line Place, string Picture, Key<EnemyKind> Against, Seq<GoerView> Squad, Seq<Spoken> Answers, Seq<StopView> Stops, HomeView Home)
{
    public bool IsAtHome => Quest.Origin == Origin.AtHome;
    /// <summary>The pictures of everybody who can be at the party when it is won, whoever went (<see cref="GoerView.Parties"/>).</summary>
    public required Seq<string> AllParties { get; init; }
    /// <summary>Whoever asked for it and tells the squad what it is about. None: nobody did.</summary>
    public EnvoyView? Envoy { get; init; }
    /// <summary>What each of them thinks of it as it starts, in the order in which they would speak.</summary>
    public required Seq<Spoken> Opinions { get; init; }
    /// <summary>What the place is, by which the victory is played: "caves".</summary>
    public required string Kind { get; init; }
    /// <summary>The whole way, with what they never came to.</summary>
    public required Seq<StopOnNotice> Route { get; init; }
    /// <summary>All there is to win beside gold, in the order of the way.</summary>
    public required Seq<PrizeView> Prizes { get; init; }
    /// <summary>What all its foes have.</summary>
    public required Seq<ModView> Mods { get; init; }
    public required Seq<ConditionOnNotice> Conditions { get; init; }
    /// <summary>How they stood at the door of each stop, and behind them how they stood at the end.</summary>
    public required Seq<Walk> Walks { get; init; }
    /// <summary>All this way: bandits.</summary>
    public required Line Foes { get; init; }

    /// <summary>Who is heard as it starts, before the first room (D-1103 point 4596): two of them, or the only one there is.</summary>
    /// <param name="shouted">Who was heard as they were sent: the others come first now. None: nobody was.</param>
    public Seq<Spoken> Begins(Id<Unit>? shouted) =>
        Squad.Count == 1 ? Opinions : Opinions.Where(line => line.Remark.By != shouted).Take(2).ToSeq();
}

/// <param name="Room">Where it is, from 0.</param>
public sealed record PrizeView(int Room, LootView Loot);

/// <param name="Star">None: it has none.</param>
public sealed record ModView(Key<FoeMod> Mod, Line Name, Line About, Star? Star = null);

/// <param name="Drawn">Their sheet: "western-man2".</param>
/// <param name="Cloth">The colour of their banner.</param>
/// <param name="Voice">None: nobody has spoken for them yet.</param>
public sealed record EnvoyView(string Drawn, Line Of, string Cloth, string? Voice)
{
    public required Key<Factions.Faction> Faction { get; init; }
}

/// <param name="Voice">None: nobody has recorded it.</param>
/// <param name="Hp">As they leave.</param>
public sealed record GoerView(Id<Unit> Unit, string Name, Key<Look> Look, Key<Voice>? Voice, Key<BattleItem>? Item, Amount Hp, Amount MaxHp, AttackHeard Attack)
{
    public Star Star { get; init; }
    /// <summary>The picture of them at the party when it is won: "party/wolfkin-man/magic-blood".</summary>
    public required string Parties { get; init; }
    /// <summary>So many as they leave.</summary>
    public int Wounds { get; init; }
    /// <summary>What they strike with, and how the foes of this quest take it.</summary>
    public required Named<DamageKind> Strikes { get; init; }
    public Match Match { get; init; }
    public required Line MoveName { get; init; }

    /// <summary>One for each people, gender, and skill or style (D-1103 points 4487, 4513).</summary>
    public static string PartyOf(Look look) => $"party/{look.People}-{look.Gender}/{look.Skill?.Name ?? look.Style!.Value.Name.Replace('/', '-')}".ToLowerInvariant();
}

/// <summary>What an attack sounds like, by the keys of the sound table. What isn't said is silent.</summary>
public sealed record AttackHeard(string? Start, string? Blow, string? Touches, Seq<string> Along, Loudness Loud)
{
    /// <summary>It lands with what the weapon is made of: a fist, a hammer.</summary>
    public bool HearsMaterial { get; init; }
    internal static AttackHeard Of(Reading reading, AttackSounds attack)
    {
        FigureSound blow = reading.Def(attack.Blow);
        return new(Sound(attack.Start), blow.Sound, Sound(attack.Touches), attack.Along.Select(along => Sound(along)).OfType<string>().ToSeq(), attack.Loud) { HearsMaterial = blow.HearsMaterial };

        string? Sound(Key<FigureSound>? sound) => sound is { } there ? reading.Def(there).Sound : null;
    }
}

/// <summary>Where a stop happens.</summary>
/// <param name="Picture">Of the place's room: "q108-r6". None: it is in the fort.</param>
/// <param name="Heard">What runs on there, by the keys of the sound table.</param>
/// <param name="Step">How steps sound. None: they aren't heard.</param>
public sealed record SettingView(string? Picture, Cover Cover, Seq<string> Heard, string? Step)
{
    /// <summary>The room of the fort, and its tier.</summary>
    public (Key<BuildingKind> Kind, int Tier)? Building { get; init; }
}

public sealed record WoundView(Id<Unit> Unit, Line Name, Star Star);

/// <param name="Number">From 0.</param>
/// <param name="Hp">Of the squad as they come there, and as they go on.</param>
public abstract record StopView(int Number, SettingView Where, Seq<Spoken> Before, Seq<Spoken> After, Seq<Amount> Hp, Seq<Amount> HpAfter)
{
    public Seq<WoundView> Wounds { get; init; } = [];
}

/// <param name="Gold">What they find on them once it is won.</param>
public sealed record FightStop(int Number, SettingView Where, Seq<Spoken> Before, Seq<Spoken> After, Seq<Amount> Hp, Seq<Amount> HpAfter, Bout Bout, BattleRecord Record, Seq<FoeView> Foes, Amount Gold, bool IsLast)
    : StopView(Number, Where, Before, After, Hp, HpAfter);

/// <param name="Cry">None: a man's or a woman's.</param>
public sealed record FoeView(Key<Enemy> Drawn, Rank Rank, AttackHeard Attack, string Struck, string? Under, string Cry)
{
    /// <summary>What it is called goes by this (EnemyWords).</summary>
    public int Naming { get; init; }
    public required Key<Move> Move { get; init; }
    public required Line MoveName { get; init; }
    public required Line AboutMove { get; init; }
    /// <summary>Its own, beside what all of them have.</summary>
    public Seq<ModView> Mods { get; init; } = [];
}

/// <param name="Curio">Its picture: "q108-c1-2-1". None: there is nothing to be seen.</param>
/// <param name="How">What somebody does there, and what is heard of it.</param>
/// <param name="Xp">What it teaches whoever tried. None: nothing, or their use of the skill counted before.</param>
public sealed record CheckStop(int Number, SettingView Where, Seq<Spoken> Before, Seq<Spoken> After, Seq<Amount> Hp, Seq<Amount> HpAfter, string? Curio, CurioView? About, CurioSkill How, Id<Unit> By, Key<Skill> Skill, Share Chance, bool IsPassed, Amount? Xp)
    : StopView(Number, Where, Before, After, Hp, HpAfter)
{
    /// <summary>How well they know it with all that helps them, and the level of the quest, which it is tried against.</summary>
    public Amount Level { get; init; }
    public int Against { get; init; }
    /// <summary>What there is to win.</summary>
    public LootView? Prize { get; init; }
    /// <summary>Or what will happen to them, or won't.</summary>
    public Quests.Holds? Hazard { get; init; }
}

public sealed record CurioView(CurioIs Is, CurioSounds Sounds, CurioVoice? Voice);

public sealed record TreasureStop(int Number, SettingView Where, Seq<Spoken> Before, Seq<Spoken> After, Seq<Amount> Hp, Amount Gold, Seq<LootView> Loot)
    : StopView(Number, Where, Before, After, Hp, Hp);

public enum LootKind { Gold, Goods, Item, Recruit, Captive, Relic, Chest }

/// <summary>Something won, as it is shown on a card.</summary>
/// <param name="Key">Which good or item. Of a find: its kind.</param>
/// <param name="HowMuch">None: it is one thing.</param>
/// <param name="Rarity">None: it is gold.</param>
public sealed record LootView(LootKind Kind, string Key, Line Name, Amount? HowMuch, Key<Rarity>? Rarity, Star? Star)
{
    internal static LootView Of(Reading reading, Loot loot) => loot switch
    {
        HoldingLoot { What: var what } some => new(some.Rarity is null ? LootKind.Gold : LootKind.Goods, what.Name, reading.KindOf(what)!.Name, some.HowMuch, some.Rarity, null),
        ItemLoot { Item: var item } => new(LootKind.Item, item.Kind.Name, reading.NameOf(item.Kind), null, loot.Rarity, item.Star),
        CoveredLoot { Find: var find } => OfFind(find.Kind, loot.Rarity, find.Star),
        _ => throw new UnreachableException($"Nobody says what {loot} looks like."),
    };

    private static LootView OfFind(FindKind kind, Key<Rarity>? rarity, Star? star) => kind switch
    {
        FindKind.Recruit => new(LootKind.Recruit, "recruit", Line.Of("playback/recruit"), null, rarity, star),
        FindKind.Captive => new(LootKind.Captive, "captive", Line.Of("playback/captive"), null, rarity, star),
        FindKind.Relic => new(LootKind.Relic, "relic", Line.Of("playback/relic"), null, rarity, star),
        FindKind.Chest => new(LootKind.Chest, "chest", Line.Of("playback/chest"), null, rarity, star),
        _ => throw new UnreachableException($"Nobody says what {kind} looks like."),
    };
}

/// <param name="Gold">What came home of it.</param>
/// <param name="Learned">One row for each who is still here.</param>
public sealed record HomeView(WalkEnd End, Amount Gold, Seq<LootView> Loot, Seq<LearnedView> Learned, Seq<Spoken> Says)
{
    public bool IsWon => End == WalkEnd.Won;
}

/// <summary>What somebody learned on the quest, in the skill that got the furthest.</summary>
/// <param name="Xp">In all skills together.</param>
/// <param name="Bar">How full it was on the way to the next level, and how full it is.</param>
public sealed record LearnedView(Id<Unit> Unit, Key<Skill> Skill, int LevelWas, int Level, Amount Xp, Share BarWas, Share Bar)
{
    /// <summary>Morale or Terror holds them back: what they have of it, and what they need.</summary>
    public (Amount Has, Amount Needs)? HeldBack { get; init; }
    public bool HasRisen => Level > LevelWas;
}
