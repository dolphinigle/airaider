using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Quests;

/// <summary>Who fits a quest best. No dice are thrown for it, but many squads are looked at: a screen asks for it beside the game, as for the chance.</summary>
public static class Fitting
{
    /// <summary>The squad planned for it, and whoever fits best in its free places. There may be too few people to fill them.</summary>
    public static readonly Derived<Id<Quest>, Seq<Goer>> OfCard = new("squads of cards", (reading, id) =>
        reading.Quest(id) is null ? [] : reading.Get(Squad!, (id, reading.PlanNow() is var plan && plan.Quest == id ? plan.Squad : [])));

    private static readonly Derived<(Id<Quest> Quest, Seq<Goer> Stay), Seq<Goer>> Squad = new("fitting squads", Fill);

    internal static void Add(Registry to) => to.Command<AutoSquad>(WhyNotFill, (change, auto) =>
    {
        Plan plan = change.Now.PlanNow();
        change.SetPlan(plan with { Squad = auto.Squad.Select(unit => plan.Squad.FirstOrDefault(goer => goer.Unit == unit) ?? new(unit)).ToSeq() });
    });

    private static Refusal? WhyNotFill(Reading reading, AutoSquad auto)
    {
        if (reading.PlannedQuest() is not { } quest) return Refusal.Because("quests/none-picked");
        Seq<Goer> squad = reading.PlanNow().Squad;
        if (squad.Count >= quest.Size) return Refusal.Because("quests/squad-is-full");
        // Found before the squad changed: whoever is in it stays.
        if (auto.Squad.Count > quest.Size || auto.Squad.Distinct().Count() < auto.Squad.Count || squad.Any(goer => !auto.Squad.Contains(goer.Unit))) return Refusal.Because("quests/squad-has-changed");
        return auto.Squad.Count == squad.Count ? Refusal.Because("quests/nobody-could-go") : auto.Squad.Select(reading.WhyNotGo).FirstOrDefault(no => no is not null);
    }

    private static IEnumerable<Id<Unit>> WhoCouldGo(Reading reading, Seq<Goer> squad) => reading.Company().Where(unit => squad.All(goer => goer.Unit != unit) && reading.WhyNotGo(unit) is null);

    private static Seq<Goer> Fill(Reading reading, (Id<Quest> Quest, Seq<Goer> Stay) of)
    {
        Quest quest = reading.Quest(of.Quest)!;
        int free = quest.Size - of.Stay.Count;
        if (free <= 0) return of.Stay;
        bool needsMerc = !of.Stay.Any(goer => IsMerc(goer.Unit));
        Seq<Id<Unit>> candidates = Candidates(reading, quest, of.Stay, free, needsMerc);
        if (candidates.Count == 0) return of.Stay;
        bool hasMerc = candidates.Any(IsMerc);
        return Choose(candidates, Math.Min(free, candidates.Count))
            .Where(chosen => !needsMerc || !hasMerc || chosen.Any(IsMerc))
            .Select(chosen => InOrder(reading, of.Stay, chosen))
            .Select(squad => (Squad: squad, How: HowWell.Of(reading, quest, squad)))
            .Aggregate(((Seq<Goer> Squad, HowWell How)?)null, (best, one) => best is { } so && so.How.CompareTo(one.How) >= 0 ? best : one)?.Squad ?? of.Stay;

        bool IsMerc(Id<Unit> unit) => reading.Unit(unit).Standing == Standing.Merc;
    }

    /// <summary>The best fighters, the best at each check, and a merc if there is none among them. Whoever lies in the Infirmary comes only when there is nobody else.</summary>
    private static Seq<Id<Unit>> Candidates(Reading reading, Quest quest, Seq<Goer> stay, int free, bool needsMerc)
    {
        Seq<Id<Unit>> all = WhoCouldGo(reading, stay).ToSeq(), well = all.Where(unit => !reading.IsPatient(unit)).ToSeq();
        Id<Unit>[] ranked = [.. all.OrderBy(reading.IsPatient).ThenByDescending(unit => HowStrong(reading, quest, unit)).ThenBy(unit => unit)];
        List<Id<Unit>> best = [.. ranked.Take(well.Count >= free ? well.Count : ranked.Length)];
        int most = reading.The<QuestNumbers>().Trying.Candidates;
        if (best.Count > most) best.RemoveRange(most, best.Count - most);
        if (well.Count > 0) best.AddRange(quest.Rooms.OfType<CheckRoom>().Select(check => reading.GoesFor(check.Skill, well)));
        if (needsMerc) best.AddRange(ranked.Where(unit => reading.Unit(unit).Standing == Standing.Merc).Take(1));
        return best.Distinct().ToSeq();
    }

    /// <summary>A quick look at somebody: how long they stand, times what they do to this enemy.</summary>
    private static Unrounded HowStrong(Reading reading, Quest quest, Id<Unit> unit)
    {
        Fighter fighter = reading.FighterOf(unit);
        EnemyKind enemy = reading.Def(reading.EnemyOf(quest));
        FightNumbers numbers = reading.The<FightNumbers>();
        Unrounded strong = Unrounded.Of(fighter.MaxHp) * Unrounded.Of(fighter.Damage);
        if (fighter.Element == enemy.WeakTo) strong *= numbers.Weak;
        if (fighter.Element == enemy.Resists) strong *= numbers.Resisted;
        foreach (TakesLess less in quest.Mods.SelectMany(mod => reading.Def(mod).Does).OfType<TakesLess>())
            if (less.From.Contains(fighter.Class)) strong /= Share.All + less.By;
        return reading.SquadFactors(quest, [unit])[0].Aggregate(strong, (all, factor) => all * factor.Times);
    }

    /// <summary>Whoever is at their best in front goes in front, those with the most HP first. Those who were there keep their order.</summary>
    private static Seq<Goer> InOrder(Reading reading, Seq<Goer> stay, IEnumerable<Id<Unit>> joining)
    {
        List<Goer> squad = [.. stay];
        foreach (Id<Unit> unit in joining)
        {
            int before = squad.FindIndex(goer => IsBefore(unit, goer.Unit));
            squad.Insert(before < 0 ? squad.Count : before, new(unit));
        }
        return squad.ToSeq();

        bool IsBefore(Id<Unit> one, Id<Unit> other)
        {
            Fighter a = reading.FighterOf(one), b = reading.FighterOf(other);
            return (InFront(b), b.MaxHp, one).CompareTo((InFront(a), a.MaxHp, other)) < 0;
        }

        Share InFront(Fighter fighter) => reading.The<FightNumbers>().Places.TryGetValue(fighter.Class, out Seq<Share>? places) ? places[0] - places[^1] : Share.None;
    }

    /// <summary>Every way to take so many of them.</summary>
    private static IEnumerable<Seq<Id<Unit>>> Choose(Seq<Id<Unit>> from, int count, int start = 0) => count == 0 ? [[]]
        : Enumerable.Range(start, Math.Max(0, from.Count - start - count + 1)).SelectMany(first => Choose(from, count - 1, first + 1).Select(others => (Seq<Id<Unit>>)[from[first], .. others]));

    /// <summary>How a squad does on a quest without luck. More is better.</summary>
    /// <param name="IsWon">First whether they get through at all.</param>
    /// <param name="Rooms">If not, how far they come.</param>
    /// <param name="Rest">If they do, how much of their HP is left, times how likely they pass the gates. If not, what they did to those who beat them.</param>
    /// <param name="Whole">Then fewer old wounds.</param>
    private readonly record struct HowWell(bool IsWon, int Rooms, Unrounded Rest, int Whole) : IComparable<HowWell>
    {
        public static HowWell Of(Reading reading, Quest quest, Seq<Goer> squad)
        {
            Attempt attempt = new(reading, quest, squad);
            Went went = attempt.OnAverage(Share.All);
            return new(went.Walk.IsWon, went.Walk.Rooms, went.Walk.IsWon ? attempt.LeftOf(went.Walk) * attempt.Gates : Unrounded.Of(went.Dealt), -went.Walk.Squad.Sum(walker => walker.Wounds.Count));
        }

        public int CompareTo(HowWell other) => (IsWon, Rooms, Rest, Whole).CompareTo((other.IsWon, other.Rooms, other.Rest, other.Whole));
    }
}
