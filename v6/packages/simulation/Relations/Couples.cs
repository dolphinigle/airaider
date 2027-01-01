using Misfits.Calendar;
using Misfits.Core;
using Misfits.Needs;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>Falling in love, getting engaged, parting. Two are married only when their wedding is held.</summary>
public static class Couples
{
    /// <summary>The wedding is held. Whoever heard that it is due says when.</summary>
    public static void Marry(this Change change, Id<Unit> a, Id<Unit> b)
    {
        MoodsGiven moods = change.Now.The<RelationNumbers>().Moods;
        change.PutPair(a, b, change.Now.PairAt(a, b) with { Romance = new(RomanceStage.Married, change.Now.Week()) });
        (Id<Person> one, Id<Person> other) = (change.PlaceOnTree(a), change.PlaceOnTree(b));
        Joined(one, other);
        Joined(other, one);
        if (change.Now.Avatar() is { } you && (you == a || you == b)) YourMarriage.CourtsNobody(change);
        foreach (Id<Unit> merc in change.Now.Mercs()) change.GiveMood(merc, merc == a || merc == b ? moods.GotMarried : moods.AtTheWedding);
        change.Tell(new GotMarried(a, b));
        PartStepFamily(change);

        void Joined(Id<Person> person, Id<Person> to)
        {
            Person who = change.Now.Person(person);
            if (!who.MarriedTo.Contains(to)) change.Put(RelationState.Kin, person, who with { MarriedTo = [.. who.MarriedTo, to] });
        }
    }

    /// <summary>Who are lovers and now step-family, for their parents have married, are so no more. That of two who are married can't happen: see who may be a couple.</summary>
    private static void PartStepFamily(Change change)
    {
        foreach ((PairOf two, Pair pair) in change.Now.Of(RelationState.Pairs.Table))
        {
            if (!pair.IsCouple || pair.Romance!.Stage == RomanceStage.Married || !change.Now.AreStepFamily(two.First, two.Second)) continue;
            (Id<Unit> leaver, Id<Unit> left) = change.Dice("parted by a wedding", two.First.Number, two.Second.Number).Below(2) == 0 ? (two.First, two.Second) : (two.Second, two.First);
            change.PutPair(two.First, two.Second, Parted(change, leaver, left, pair));
        }
        YourMarriage.EndIfFamily(change);
    }

    /// <summary>Does their wedding still hold, now that its turn has come?</summary>
    public static bool StillDue(this Reading reading, Id<Unit> a, Id<Unit> b) =>
        reading.IsOfTheCompany(a) && reading.IsOfTheCompany(b)
        && reading.MayPair(a, b)
        && (reading.PairAt(a, b) is { StillSince: null, Romance: { Stage: RomanceStage.Engaged, WeddingIn: null } } || reading.Courtship().HasProposed && reading.AreCourting(a, b));

    /// <summary>Both are free, and nothing stands between them for good.</summary>
    internal static bool AreFreeFor(this Reading reading, Heart a, Heart b) =>
        !a.IsAvatar && !b.IsAvatar && reading.Courtship().LoveInterest is var courted && courted != a.Unit && courted != b.Unit && !HadBreakUp(reading, a) && !HadBreakUp(reading, b) && reading.MayPair(a.Unit, b.Unit);

    /// <summary>After a good meeting.</summary>
    internal static void MayFallInLove(Change change, Circle circle, Twosome two)
    {
        (Heart a, Heart b, LoveNumbers love) = (two.First, two.Second, circle.Numbers.Love);
        if (two.Pair.Status < love.From || two.Pair.MadeUp || circle.IsTaken(a) || circle.IsTaken(b) || !change.Now.AreFreeFor(a, b)) return;
        if (!circle.DiceOf(two).Chance(love.Chance * a.For(b.Gender) * b.For(a.Gender))) return;
        circle.Becomes(two, BecomeLovers(change, two.Key, two.Pair));
    }

    /// <summary>A former couple comes together again, once and with less ado.</summary>
    /// <returns>What they are now, for the caller to put.</returns>
    internal static Pair BecomeLovers(Change change, PairOf two, Pair pair)
    {
        Pair now = pair with { Romance = new(RomanceStage.Lovers, change.Now.Week()), MadeUp = pair.Romance is not null };
        if (now.MadeUp)
        {
            change.Tell(new MadeUp(two.First, two.Second));
            return now;
        }
        foreach (Id<Unit> one in new[] { two.First, two.Second }) change.GiveMood(one, change.Now.The<RelationNumbers>().Moods.FellInLove);
        change.Tell(new FellInLove(two.First, two.Second));
        return now;
    }

    internal static void Run(Change change, Circle circle)
    {
        // Nobody asks after an older one any more.
        foreach ((Id<Unit> unit, BreakUp last) in change.Now.Of(RelationState.BreakUps.Table))
            if (circle.Week - last.Week >= circle.Numbers.BreakUp.NoLoveFor) change.Drop(RelationState.BreakUps, unit);
        foreach (Twosome two in circle.Pairs)
        {
            // The player's own marriage ends only when one of the two leaves.
            if (!two.Pair.IsCouple || two.First.IsAvatar || two.Second.IsAvatar) continue;
            Quarrel(change, circle, two);
            if (two.Pair.IsCouple) ComeCloser(change, circle, two);
        }
    }

    private static bool HadBreakUp(Reading reading, Heart one) =>
        reading.Row(RelationState.BreakUps.Table, one.Unit) is { } last && reading.Week() - last.Week < reading.The<RelationNumbers>().BreakUp.NoLoveFor;

    /// <summary>Below their line it is told once, and each week they may part.</summary>
    private static void Quarrel(Change change, Circle circle, Twosome two)
    {
        (Romance romance, BreakUpNumbers numbers) = (two.Pair.Romance!, circle.Numbers.BreakUp);
        bool areMarried = romance.Stage == RomanceStage.Married;
        Amount line = areMarried ? numbers.Married : numbers.Lovers;
        if (two.Opinion >= line)
        {
            if (romance.InTrouble && two.Opinion >= line + numbers.CalmAbove) Becomes(romance with { InTrouble = false });
            return;
        }
        if (!romance.InTrouble)
        {
            romance = Becomes(romance with { InTrouble = true });
            change.Tell(new InTrouble(two.First.Unit, two.Second.Unit));
        }
        if (circle.Week - romance.Since < numbers.NotBefore) return;
        if (circle.DiceOf(two).Chance(numbers.Chance * two.First.BreaksUp * two.Second.BreaksUp * (areMarried ? numbers.WhenMarried : Share.All))) Part(change, circle, two);

        Romance Becomes(Romance now)
        {
            circle.Becomes(two, two.Pair with { Romance = now });
            return now;
        }
    }

    /// <summary>The more restless of the two leaves; if they are alike, either.</summary>
    private static void Part(Change change, Circle circle, Twosome two)
    {
        int more = two.First.BreaksUp.CompareTo(two.Second.BreaksUp);
        (Heart leaver, Heart left) = more > 0 || more == 0 && circle.DiceOf(two).Below(2) == 0 ? (two.First, two.Second) : (two.Second, two.First);
        circle.Becomes(two, Parted(change, leaver.Unit, left.Unit, two.Pair));
    }

    /// <returns>What they are now, for the caller to put.</returns>
    private static Pair Parted(Change change, Id<Unit> leaver, Id<Unit> left, Pair pair)
    {
        bool wereMarried = pair.Romance!.Stage == RomanceStage.Married;
        MoodsGiven moods = change.Now.The<RelationNumbers>().Moods;
        change.GiveMood(left, wereMarried ? moods.Divorced : moods.Dumped);
        change.GiveMood(leaver, moods.BrokeItOff);
        foreach (Id<Unit> one in new[] { leaver, left })
        {
            change.Put(RelationState.BreakUps, one, new(change.Now.Week()));
            change.EndMood(one, moods.WifeIsPregnant);
        }
        change.Tell(wereMarried ? new Divorced(leaver, left) : new BrokeUp(leaver, left));
        return pair with { Romance = new(wereMarried ? RomanceStage.FormerSpouses : RomanceStage.FormerLovers, change.Now.Week()) };
    }

    /// <summary>Lovers get engaged, if both are mercs; the engaged hear when their wedding is due.</summary>
    private static void ComeCloser(Change change, Circle circle, Twosome two)
    {
        (Romance romance, LoveNumbers love) = (two.Pair.Romance!, circle.Numbers.Love);
        if (romance.Stage == RomanceStage.Lovers && !two.First.IsThrall && !two.Second.IsThrall)
        {
            romance = romance with { WeeksHigh = two.Opinion > love.EngagedAbove ? romance.WeeksHigh + 1 : 0 };
            if (romance.WeeksHigh >= love.EngagedAfter && circle.DiceOf(two).Chance(love.Engaged))
            {
                romance = romance with { Stage = RomanceStage.Engaged, WeeksHigh = 0, WeddingIn = circle.Week + love.WeddingAfter };
                change.Tell(new GotEngaged(two.First.Unit, two.Second.Unit, circle.Week + love.WeddingAfter));
            }
        }
        // Told at the end of the week before, so that it can be held in its own.
        if (romance.WeddingIn <= circle.Week + 1)
        {
            romance = romance with { WeddingIn = null };
            change.Tell(new WeddingDue(two.First.Unit, two.Second.Unit));
        }
        if (romance != two.Pair.Romance) circle.Becomes(two, two.Pair with { Romance = romance });
    }
}
