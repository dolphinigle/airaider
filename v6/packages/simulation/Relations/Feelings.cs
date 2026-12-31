using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>What two people are to each other, for the screen and for who writes about them.</summary>
/// <param name="Kin">What the first is to the second.</param>
/// <param name="Opinion">They have of each other, from 100 below nothing to 100.</param>
/// <param name="Why">What makes the chemistry. The spark isn't told.</param>
/// <param name="LastMeeting">Of the last weeks.</param>
public sealed record Feeling(Status Status, Romance? Romance, Key<Tie>? Kin, Amount Opinion, int Chemistry, Seq<Line> Why, Meeting? LastMeeting);

/// <summary>Chemistry, which hardly ever changes, and the opinion that grows out of meetings: docs/design/v6-modules/Relations.md part 10.</summary>
public static class Feelings
{
    /// <summary>The most that anybody can think of anybody.</summary>
    private static readonly Amount MostOpinion = Amount.Of(100);

    public static Feeling Between(this Reading reading, Id<Unit> a, Id<Unit> b)
    {
        (Heart one, Heart other, Pair pair, Key<Tie>? kin) = (reading.HeartOf(a), reading.HeartOf(b), reading.PairAt(a, b), reading.KinTie(a, b));
        RelationNumbers numbers = reading.The<RelationNumbers>();
        return new(pair.Status, pair.Romance, kin, reading.OpinionOf(a, b), numbers.Together(reading.NaturalChemistry(one, other, kin is not null), pair.Romance), Reasons(reading, one, other, pair, kin is not null),
            pair.Meetings.Count > 0 ? pair.Meetings[^1] : null);
    }

    public static Amount OpinionOf(this Reading reading, Id<Unit> a, Id<Unit> b)
    {
        RelationNumbers numbers = reading.The<RelationNumbers>();
        Pair pair = reading.PairAt(a, b);
        int week = pair.StillSince ?? reading.Week();
        return numbers.Together(reading.FixedOpinion(reading.HeartOf(a), reading.HeartOf(b), reading.KinTie(a, b)), pair.Romance, pair.Meetings.Aggregate(Amount.Zero, (sum, meeting) => sum + numbers.LeftOf(meeting, week)));
    }

    /// <summary>What happened between them; strangers when nothing did.</summary>
    public static Pair PairAt(this Reading reading, Id<Unit> a, Id<Unit> b) => reading.Row(RelationState.Pairs.Table, PairOf.These(a, b)) ?? Pair.Strangers;

    /// <summary>All of it but what they went through as a couple.</summary>
    internal static int NaturalChemistry(this Reading reading, Heart a, Heart b, bool areKin)
    {
        ChemistryNumbers numbers = reading.The<RelationNumbers>().Chemistry;
        int sum = Spark(reading, a.Unit, b.Unit, numbers.SidesOfADie);
        foreach (Key<Trait> trait in a.Character) sum += b.Character.Contains(trait) ? numbers.SharedTrait : b.Against.Contains(trait) ? numbers.OppositeTraits : 0;
        (bool expect, bool have) = reading.ChildOf(a.Unit, b.Unit);
        sum += (expect ? numbers.Expecting : 0) + (have ? numbers.ChildTogether : 0) + ((a.IsAvatar || b.IsAvatar) && reading.AreCourting(a.Unit, b.Unit) ? numbers.Courting : 0);
        return sum + (a.Background == b.Background ? numbers.SameBackground : 0) + (a.People == b.People ? numbers.SamePeople : 0) + (areKin ? numbers.Kin : 0);
    }

    internal static int Together(this RelationNumbers numbers, int natural, Romance? romance) =>
        Math.Clamp(natural + (romance is null ? 0 : romance.IsCouple ? numbers.Chemistry.Couple : numbers.Chemistry.FormerCouple), -numbers.Chemistry.Most, numbers.Chemistry.Most);

    /// <summary>What they think of each other whatever happens when they meet: family, looks and manner, and a child of theirs.</summary>
    internal static Amount FixedOpinion(this Reading reading, Heart a, Heart b, Key<Tie>? kin) =>
        Amount.Of((kin is { } tie ? reading.Def(tie).Opinion : 0) + OfParents(reading, a.Unit, b.Unit) + a.Manner + b.Manner + (a.Likes(b.Gender) ? b.Looks : 0) + (b.Likes(a.Gender) ? a.Looks : 0));

    private static int OfParents(Reading reading, Id<Unit> a, Id<Unit> b) => reading.ChildOf(a, b) switch
    {
        (true, _) => reading.The<RelationNumbers>().Children.OpinionExpecting,
        (_, true) => reading.The<RelationNumbers>().Children.OpinionAsParents,
        _ => 0,
    };

    internal static Amount Together(this RelationNumbers numbers, Amount fromTheStart, Romance? romance, Amount meetings)
    {
        Amount sum = fromTheStart + Amount.Of(romance is null ? 0 : numbers.OpinionByRomance.Of(romance.Stage)) + meetings;
        return sum > MostOpinion ? MostOpinion : sum < -MostOpinion ? -MostOpinion : sum;
    }

    /// <summary>What is left of a meeting in this week.</summary>
    internal static Amount LeftOf(this RelationNumbers numbers, Meeting meeting, int week) =>
        new(Rounding.Divide((Int128)meeting.Worth.Hundredths * Math.Max(0, numbers.Meetings.Fades - (week - meeting.Week)), numbers.Meetings.Fades));

    /// <summary>The status after a week. One they have is lost only some way beyond where it began; then the next that still holds is theirs.</summary>
    internal static Status StatusAt(this RelationNumbers numbers, Amount opinion, Status was)
    {
        Status reached = Furthest(Amount.Zero), held = Furthest(numbers.Holds);
        return was > Status.None && held > Status.None ? Max(reached, Min(was, held))
            : was < Status.None && held < Status.None ? Min(reached, Max(was, held))
            : reached;

        Status Furthest(Amount within)
        {
            Status furthest = Status.None;
            foreach (StatusFrom one in numbers.Statuses)
                if (one.Status > Status.None ? opinion >= one.From - within && one.Status > furthest : opinion <= one.From + within && one.Status < furthest) furthest = one.Status;
            return furthest;
        }

        static Status Max(Status a, Status b) => a > b ? a : b;
        static Status Min(Status a, Status b) => a < b ? a : b;
    }

    // Thrown once for all time, so nobody has to keep it.
    private static int Spark(Reading reading, Id<Unit> a, Id<Unit> b, int sides)
    {
        PairOf pair = PairOf.These(a, b);
        Dice dice = reading.Settled("spark", pair.First.Number, pair.Second.Number);
        return dice.Below(sides) + dice.Below(sides) - (sides - 1);
    }

    private static Seq<Line> Reasons(Reading reading, Heart a, Heart b, Pair pair, bool areKin)
    {
        List<Line> why = [.. a.Character.Where(b.Character.Contains).Select(trait => Line.Of("relations/both-are", ("trait", reading.NameOf(trait)))),
            .. a.Character.Where(b.Against.Contains).Select(trait => Line.Of("relations/opposites", ("one", reading.NameOf(trait)), ("other", reading.NameOf(reading.Def(trait).Opposite!.Value))))];
        if (a.Background == b.Background) why.Add(Line.Of("relations/same-background"));
        if (a.People == b.People) why.Add(Line.Of("relations/same-people"));
        if (areKin) why.Add(Line.Of("relations/family"));
        (bool expect, bool have) = reading.ChildOf(a.Unit, b.Unit);
        if (expect) why.Add(Line.Of("relations/expect-a-child"));
        if (have) why.Add(Line.Of("relations/have-a-child"));
        if (reading.AreCourting(a.Unit, b.Unit)) why.Add(Line.Of("relations/courting"));
        if (pair.Romance is { } romance) why.Add(romance.IsCouple ? Line.Of("relations/a-couple") : Line.Of("relations/former-couple"));
        return why.ToSeq();
    }
}
