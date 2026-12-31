using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>What content can say of two people.</summary>
public enum Bond { Friends, BestFriends, Rivals, SwornEnemies, Lovers, Engaged, Married, FormerCouple, Siblings, ParentAndChild }

/// <summary>Of a parent and their child, A is the parent.</summary>
public sealed record AreTied(Role<Id<Unit>> A, Role<Id<Unit>> B, Bond As) : Condition;

/// <summary>They are at least halfway there, and not there yet. Every event that makes them so asks it.</summary>
public sealed record CouldBecomeTied(Role<Id<Unit>> A, Role<Id<Unit>> B, Bond As) : Condition;

/// <summary>Friends, rivals or lovers from now on.</summary>
public sealed record BecomeTied(Role<Id<Unit>> A, Role<Id<Unit>> B, Bond As) : Effect;

public sealed record Marry(Role<Id<Unit>> A, Role<Id<Unit>> B) : Effect;

/// <summary>The event about this child is shown: its next stage begins.</summary>
public sealed record ChildGoesOn(Role<Id<Child>> Child) : Effect;

public static class TiedInContent
{
    public static bool AreTied(this Reading reading, Id<Unit> a, Id<Unit> b, Bond bond) => reading.PairAt(a, b) is { StillSince: null } pair && bond switch
    {
        Bond.Friends => !pair.IsCouple && pair.Status >= Status.Friends,
        Bond.BestFriends => !pair.IsCouple && pair.Status == Status.BestFriends,
        Bond.Rivals => !pair.IsCouple && pair.Status <= Status.Rivals,
        Bond.SwornEnemies => !pair.IsCouple && pair.Status == Status.SwornEnemies,
        Bond.Lovers => pair.Romance?.Stage == RomanceStage.Lovers,
        Bond.Engaged => pair.Romance?.Stage == RomanceStage.Engaged,
        Bond.Married => pair.Romance?.Stage == RomanceStage.Married,
        Bond.FormerCouple => pair.Romance is { IsCouple: false },
        Bond.Siblings => IsBy(reading, a, b, up: 1, down: 1),
        _ => IsBy(reading, a, b, up: 1, down: 0),
    };

    public static bool CouldBecomeTied(this Reading reading, Id<Unit> a, Id<Unit> b, Bond bond)
    {
        if (reading.PairAt(a, b) is not { StillSince: null, IsCouple: false } pair || !reading.IsOfTheCompany(a) || !reading.IsOfTheCompany(b)) return false;
        Amount half = StepTo(reading, bond) * Share.Percent(50), opinion = reading.OpinionOf(a, b);
        return bond switch
        {
            Bond.Rivals => pair.Status > Status.Rivals && opinion <= half,
            Bond.Friends => pair.Status < Status.Friends && opinion >= half,
            _ => opinion >= half && !pair.MadeUp && !reading.IsTaken(a) && !reading.IsTaken(b) && reading.HeartOf(a) is var one && reading.HeartOf(b) is var other
                && one.Likes(other.Gender) && other.Likes(one.Gender) && reading.AreFreeFor(one, other),
        };
    }

    /// <summary>What was missing in their opinion is put down as one meeting, and fades like any other: they stay so only if they go on getting along.</summary>
    public static void BecomeTied(this Change change, Id<Unit> a, Id<Unit> b, Bond bond)
    {
        if (!change.Now.CouldBecomeTied(a, b, bond)) throw new InvalidOperationException($"{a} and {b} can't become {bond}.");
        PairOf two = PairOf.These(a, b);
        Pair pair = change.Now.PairAt(a, b);
        Amount missing = StepTo(change.Now, bond) - change.Now.OpinionOf(a, b);
        if (bond == Bond.Rivals ? missing < Amount.Zero : missing > Amount.Zero) pair = pair with { Meetings = [.. pair.Meetings, new(change.Now.Week(), missing, MetAt.Event)] };
        change.PutPair(a, b, pair);
        Status status = change.Now.The<RelationNumbers>().StatusAt(change.Now.OpinionOf(a, b), pair.Status);
        if (status != pair.Status) change.Tell(new StatusChanged(two.First, two.Second, pair.Status, status, pair.Meetings.Count > 0 ? pair.Meetings[^1] : null));
        pair = pair with { Status = status };
        change.PutPair(a, b, bond == Bond.Lovers ? Couples.BecomeLovers(change, two, pair) : pair);
    }

    internal static void Add(Registry to)
    {
        to.Condition<AreTied>((reading, asked, cast) => reading.AreTied(cast.Who(asked.A), cast.Who(asked.B), asked.As));
        to.Condition<CouldBecomeTied>((reading, asked, cast) => reading.CouldBecomeTied(cast.Who(asked.A), cast.Who(asked.B), asked.As));
        to.Effect<BecomeTied>((change, become, cast, _) => change.BecomeTied(cast.Who(become.A), cast.Who(become.B), become.As));
        to.Effect<Marry>((change, marry, cast, _) => change.Marry(cast.Who(marry.A), cast.Who(marry.B)));
        to.Effect<ChildGoesOn>((change, goes, cast, _) => change.ChildGoesOn(cast.Who(goes.Child)));
        to.Check<CouldBecomeTied>((_, asked) => IsMade(asked.As));
        to.Check<BecomeTied>((_, become) => IsMade(become.As));

        static IEnumerable<string> IsMade(Bond bond) => bond is Bond.Friends or Bond.Rivals or Bond.Lovers ? [] : [$"nothing makes people {bond} at once: only Friends, Rivals or Lovers."];
    }

    private static Amount StepTo(Reading reading, Bond bond)
    {
        RelationNumbers numbers = reading.The<RelationNumbers>();
        Status status = bond switch
        {
            Bond.Friends => Status.Friends,
            Bond.Rivals => Status.Rivals,
            Bond.Lovers => numbers.Love.From,
            _ => throw new ArgumentOutOfRangeException(nameof(bond), bond, "Nobody is made that at once."),
        };
        return numbers.Statuses.First(one => one.Status == status).From;
    }

    private static bool IsBy(Reading reading, Id<Unit> a, Id<Unit> b, int up, int down) => reading.KinTie(a, b) is { } tie && reading.Def(tie) is { } way && way.Up == up && way.Down == down;
}
