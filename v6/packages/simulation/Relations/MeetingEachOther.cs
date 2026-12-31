using Misfits.Core;
using Misfits.Fort;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Relations;

/// <summary>The week among people: who meets, what they are to each other then, and what lies on their minds.</summary>
internal static class MeetingEachOther
{
    public static void Run(Change change)
    {
        Circle circle = new(change);
        Seq<Together> groups = GroupsOf(change.Now);
        foreach (Together group in groups)
            foreach (Twosome two in circle.PairsAmong(group.People))
                if (group.At == MetAt.Quest || circle.DiceOf(two).Chance(circle.Numbers.Meetings.AtWork)) Meet(change, circle, two, group.At, group.Building);
        if (change.Now.Courtship().LoveInterest is { } love && change.Now.Avatar() is { } you && AreTogether(change.Now, you, love)) Meet(change, circle, circle.Between(you, love), MetAt.Fort, building: null);
        foreach (Heart one in circle.People) SeekSomebody(change, circle, one);
        foreach (Twosome two in circle.Pairs)
        {
            Status was = two.Pair.Status, now = circle.Numbers.StatusAt(two.Opinion, was);
            if (now == was) continue;
            circle.Becomes(two, two.Pair with { Status = now });
            change.Tell(new StatusChanged(two.First.Unit, two.Second.Unit, was, now, two.MetNow));
        }
        Couples.Run(change, circle);
        circle.WriteBack();
        GrowingUp.Run(change);
        OnTheirMinds.Set(change, circle, groups);
    }

    /// <summary>Both at home, or both on the quest.</summary>
    private static bool AreTogether(Reading reading, Id<Unit> a, Id<Unit> b)
    {
        return Out(a) == Out(b);

        DutyKind? Out(Id<Unit> unit) => reading.WhyAway(unit) is var why && why == DutyKind.InLesson ? null : why;
    }

    /// <summary>Whoever spent the week together: the squad of the quest, then each building with its workers, teachers and pupils.</summary>
    private static Seq<Together> GroupsOf(Reading reading)
    {
        ILookup<Key<BuildingKind>, Id<Unit>> pupils = reading.AllLessons().Where(lesson => reading.WhyAway(lesson.Pupil) == DutyKind.InLesson && reading.IsOfTheCompany(lesson.Pupil)).ToLookup(lesson => lesson.Building, lesson => lesson.Pupil);
        return
        [
            new(MetAt.Quest, null, reading.Company().Where(unit => reading.WhyAway(unit) == DutyKind.OnQuest).ToSeq()),
            .. reading.Buildings().Select(building => new Together(MetAt.Building, building.Kind, reading.Workers(building.Kind).Concat(pupils[building.Kind]).Distinct().ToSeq())),
        ];
    }

    private static IEnumerable<Twosome> PairsAmong(this Circle circle, Seq<Id<Unit>> people)
    {
        for (int second = 1; second < people.Count; second++)
            for (int first = 0; first < second; first++) yield return circle.Between(people[first], people[second]);
    }

    private static void Meet(Change change, Circle circle, Twosome two, MetAt at, Key<BuildingKind>? building)
    {
        MeetingNumbers numbers = circle.Numbers.Meetings;
        bool isGood = circle.DiceOf(two).Chance(numbers.Good + numbers.GoodByChemistry * two.Chemistry);
        two.Add(new(circle.Week, isGood ? numbers.Worth : -numbers.Worth, at) { Building = building });
        if (isGood) Couples.MayFallInLove(change, circle, two);
    }

    /// <summary>The fewer ties somebody has, the likelier. Whom they love or can't stand they meet more often than a stranger.</summary>
    private static void SeekSomebody(Change change, Circle circle, Heart one)
    {
        MeetingNumbers numbers = circle.Numbers.Meetings;
        Dice dice = change.Dice("seeks somebody", one.Unit.Number, circle.Week);
        int ties = circle.TiesOf(one);
        if (circle.People.Count < 2 || !dice.Chance(numbers.BeginsByTies[Math.Min(ties, numbers.BeginsByTies.Count - 1)])) return;
        (Twosome Two, int Weight)[] others = [.. circle.PairsOf(one.Unit).Select(two => (two, WeightOf(two)))];
        Meet(change, circle, dice.Pick(others, other => other.Weight).Two, MetAt.Fort, building: null);

        int WeightOf(Twosome two)
        {
            long opinion = Math.Abs(two.Opinion.Hundredths), full = numbers.OpinionForWeight.Hundredths;
            long weight = numbers.WeightByChemistry[Math.Abs(two.Chemistry)] * (full + opinion);
            bool isBusy = !two.Pair.IsTie && (ties >= numbers.BusyTies || circle.TiesOf(two.First == one ? two.Second : two.First) >= numbers.BusyTies);
            return (int)Rounding.Divide((Int128)weight * (isBusy ? numbers.Busy : Share.All).Parts, (Int128)full * Share.Whole);
        }
    }
}

/// <summary>People who spent the week together.</summary>
internal sealed record Together(MetAt At, Key<BuildingKind>? Building, Seq<Id<Unit>> People);
