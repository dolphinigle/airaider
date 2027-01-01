using Misfits.Core;

namespace Misfits.Quests;

/// <param name="Won">How likely every fight is won and no gate stays shut. A prize may be lost.</param>
/// <param name="Hurt">How likely somebody comes home with a new wound.</param>
/// <param name="Squad">For whom.</param>
public sealed record QuestChance(Share Won, Share Hurt, Seq<Goer> Squad);

/// <summary>A squad somewhere on its quest.</summary>
/// <param name="Walk">In a fight with what each of them has left at this moment: nothing, if they are down.</param>
/// <param name="FoesLeft">In a fight what each foe has left of its HP. None: they stand at the next room's door.</param>
public sealed record Midway(Walk Walk, Seq<Share>? FoesLeft = null);

/// <summary>How a quest will probably go. It is found by trying, so it is only asked for beside the game.</summary>
public static class Chances
{
    /// <summary>What a card shows: for the squad that is planned for it, its free places filled as Auto would. None: the card is gone, or there is no squad that could go.</summary>
    public static readonly Derived<Id<Quest>, QuestChance?> OfCard = Derived.Estimate<Id<Quest>, QuestChance?>("chances of cards", (reading, _, id) =>
        reading.Quest(id) is { } quest && reading.Get(Fitting.OfCard, id) is var squad && Squads.CanLeave(reading, quest, squad) ? reading.Get(OfSquad!, (id, squad)) : null);

    /// <summary>For any squad, in its order and with its battle items.</summary>
    public static readonly Derived<(Id<Quest> Quest, Seq<Goer> Squad), QuestChance?> OfSquad = Derived.Estimate<(Id<Quest> Quest, Seq<Goer> Squad), QuestChance?>("chances of squads", (reading, dice, of) =>
        reading.Quest(of.Quest) is { } quest && of.Squad.Count > 0 ? Find(reading, dice, quest, of.Squad) : null);

    /// <summary>How a quest will end for a squad that is on it, as it stands now.</summary>
    public static readonly Derived<Midway, Share> OnTheWay = Derived.Estimate<Midway, Share>("chances on the way", (reading, dice, now) =>
        now.Walk.End is { } end ? end == WalkEnd.Won ? Share.All : Share.None : Find(reading, dice, new Attempt(reading, now.Walk, now.FoesLeft), now.Walk.Quest, []).Won);

    private static QuestChance Find(Reading reading, DiceBox dice, Quest quest, Seq<Goer> squad) => Find(reading, dice, new Attempt(reading, quest, squad), quest, squad);

    private static QuestChance Find(Reading reading, DiceBox dice, Attempt attempt, Quest quest, Seq<Goer> squad)
    {
        TryingNumbers numbers = reading.The<QuestNumbers>().Trying;
        // Most quests are clear, and one walk without luck tells.
        Went hard = attempt.OnAverage(numbers.Safe);
        if (hard is { Walk.IsWon: true, FellIn: null }) return new(attempt.Gates.ToShare(), HurtAtChecks(quest, attempt.Checks, surely: null), squad);
        Went soft = attempt.OnAverage(numbers.Hopeless);
        if (soft is { Walk.IsWon: false, FellIn: { } room }) return new(Share.None, HurtAtChecks(quest, attempt.Checks, room), squad);

        int runs = 0, won = 0, hurt = 0;
        while (runs < numbers.FirstRuns || runs < numbers.Runs && won > 0 && won < runs)
        {
            int run = runs++;
            // Every squad has the same luck, so a better one never looks worse.
            Went went = attempt.Once((purpose, about) => dice(purpose, [run, .. about]));
            if (went.Walk.IsWon) won++;
            if (went.IsHurt) hurt++;
        }
        // Tried so few times, nothing is quite sure.
        Unrounded fights = hard.Walk.IsWon && won == runs ? Unrounded.One : Unrounded.One.Times(2 * won + 1, 2 * (runs + 1));
        return new((fights * attempt.Gates).ToShare(), Unrounded.One.Times(hurt, runs).ToShare(), squad);
    }

    /// <summary>Somebody can be wounded at a check, as long as no gate was shut before.</summary>
    /// <param name="surely">In this room somebody falls whatever happens.</param>
    private static Share HurtAtChecks(Quest quest, Seq<CheckAhead> checks, int? surely)
    {
        Unrounded hurt = Unrounded.Zero, unhurt = Unrounded.One;
        foreach (CheckAhead check in checks.Where(check => surely is null || check.Room < surely))
            if (quest.Rooms[check.Room] is HazardRoom { Hazard: Holds.Gate }) unhurt *= check.Chance;
            else if (quest.Rooms[check.Room] is HazardRoom { Hazard: Holds.Wound })
            {
                hurt += unhurt * (Share.All - check.Chance);
                unhurt *= check.Chance;
            }
        return (surely is null ? hurt : hurt + unhurt).ToShare();
    }
}
