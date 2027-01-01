using Misfits.Core;
using Misfits.Fight;
using Misfits.Needs;
using Misfits.Prestige;

namespace Misfits.Events;

/// <summary>So much of it, for so many weeks with this one.</summary>
public sealed record Lasting(Share Size, int Weeks);

/// <summary>What an event of one to five stars does where its row says it does something: Events.md rules 11 and 12. None: no event of these stars does it.</summary>
/// <param name="Comes">How often a random one is of these stars. What all leave is a week with nothing.</param>
/// <param name="Again">The same one doesn't come again for so many weeks.</param>
/// <param name="Worth">Of what the company gets done in a week.</param>
/// <param name="Output">Of what a building puts out, more or less.</param>
/// <param name="OutputOfRuined">The same in an event that also ruins what it made.</param>
/// <param name="WorkOfOne">Of somebody's work. Several share it evenly, but each has at least what everybody would.</param>
/// <param name="WorkOfAll">Of everybody's.</param>
/// <param name="FreeWeeks">A need is met for nothing.</param>
/// <param name="Slower">So much less is used for a need.</param>
/// <param name="Faster">And so much more.</param>
/// <param name="QuestPay">Of the gold of a quest; and its foes are as much stronger, where they are.</param>
/// <param name="Recovery">Weeks, sooner or later.</param>
/// <param name="OnQuests">Weeks that something lies on the quests.</param>
/// <param name="Ruins">Of what is held of each good.</param>
public sealed record StarSize(
    Key<StarSize> Key,
    Star Star,
    [property: FromBalance] Share Comes,
    [property: FromBalance] int Again,
    [property: FromBalance] Share Worth,
    [property: FromBalance] Lasting Output,
    [property: FromBalance] Lasting? OutputOfRuined,
    [property: FromBalance] Lasting WorkOfOne,
    [property: FromBalance] Lasting WorkOfAll,
    [property: FromBalance] int FreeWeeks,
    [property: FromBalance] Lasting? Slower,
    [property: FromBalance] Lasting Faster,
    [property: FromBalance] Share QuestPay,
    [property: FromBalance] int? Recovery,
    [property: FromBalance] int? OnQuests,
    [property: FromBalance] Share? Ruins) : IRow<StarSize>;

/// <param name="Good">How often a random one is a good one.</param>
/// <param name="RandomFrom">Before this tier was reached nothing comes at random, and nobody runs away.</param>
/// <param name="Week">What the company gets done in a week when the world is of level 1, 2 ... Past its end it stays.</param>
/// <param name="ForEmbassy">Favour, with the people most mercs are of, when the first envoys come.</param>
public sealed record EventNumbers(
    Key<EventNumbers> Key,
    Key<Tier> RandomFrom,
    MoodsOfEvents Moods,
    RaidNumbers Raids,
    EscapeNumbers Escapes,
    [property: FromBalance] Share Good,
    [property: FromBalance] Seq<Amount> Week,
    [property: FromBalance] Amount ForEmbassy) : IRow<EventNumbers>;

/// <summary>How news makes people feel, for the weeks and points these have: a merc, and a thrall whom it cows or who takes heart.</summary>
public sealed record MoodsOfEvents(Key<MoodKind> Glad, Key<MoodKind> Sad, Key<MoodKind> Cowed, Key<MoodKind> Bold, Key<MoodKind> Raided);

/// <param name="By">Who raids, all as often.</param>
/// <param name="From">With so much Prestige we are worth it.</param>
/// <param name="Shortest">So many weeks after the last raid the next may come,</param>
/// <param name="Longest">and then it must.</param>
/// <param name="CollectorsOneIn">A faction that we are in debt to collects in one week of so many.</param>
/// <param name="Weeks">Both can be fought so long, with the week in which they come.</param>
/// <param name="AtMost">No harder than this. Who collects a debt brings the best they have.</param>
/// <param name="Takes">Of what the quest was worth, in gold, when nobody beats them.</param>
/// <param name="AllShort">In place of the points of the mood, when nothing of it could be paid.</param>
public sealed record RaidNumbers(Seq<Key<EnemyKind>> By, Amount From, int Shortest, int Longest, int CollectorsOneIn, int Weeks, Key<Difficulty> AtMost, Share Takes, Amount AllShort);

/// <param name="Gap">After one escape so many weeks pass without another, but for what makes it longer.</param>
/// <param name="OneIn">Then somebody runs in one week of so many.</param>
/// <param name="Weeks">So long they can be caught, with the week in which they ran.</param>
public sealed record EscapeNumbers(Amount Gap, int OneIn, int Weeks, Key<Difficulty> AtMost);
