using Misfits.Calendar;
using Misfits.Core;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Retirement;

/// <summary>Who says something in the paper about somebody who retires or is back.</summary>
internal static class Remarks
{
    /// <summary>Whatever number of lines there is for a moment, each comes as often.</summary>
    private const int ManyLines = 1_000_000;

    /// <summary>What somebody is to the one who speaks. The first there is speaks.</summary>
    private enum Closest { Partner, Relative, BestFriend, Comrade }

    /// <summary>Whoever is closest to them, or gets on with them at least. Never anybody who can't stand them, or who leaves too.</summary>
    /// <param name="isAnother">Whoever was to speak has left meanwhile.</param>
    public static Remark? About(Change change, Id<Unit> whom, bool isBack, bool isAnother = false)
    {
        Reading now = change.Now;
        (Id<Unit> Unit, Closest Closest)[] speakers = [.. now.Company().Where(one => one != whom && now.LeavesBy(one) is null)
            .Select(one => (one, What: WhatIs(now, whom, one))).Where(one => one.What is not null).Select(one => (one.one, one.What!.Value))];
        if (speakers.Length == 0) return null;
        Closest closest = speakers.Min(one => one.Closest);
        Dice dice = change.Dice("who speaks of a retirement", whom.Number, now.Week(), isBack ? 1 : 0, isAnother ? 1 : 0);
        RetirementMoments moments = now.The<RetirementNumbers>().Moments;
        return Say(now, dice, dice.Pick(speakers.Where(one => one.Closest == closest).ToSeq()).Unit, (isBack, closest) switch
        {
            (false, Closest.Comrade) => moments.ComradeRetired,
            (false, _) => moments.ClosestRetired,
            (true, Closest.Comrade) => moments.ComradeIsBack,
            (true, _) => moments.ClosestIsBack,
        });
    }

    /// <summary>One of the lines they have for it.</summary>
    public static Remark Say(Reading reading, Dice dice, Id<Unit> by, Key<Moment> moment) => new(by, reading.TongueOf(by), moment, dice.Below(ManyLines));

    private static Closest? WhatIs(Reading reading, Id<Unit> whom, Id<Unit> to)
    {
        Pair pair = reading.PairAt(whom, to);
        if (pair.AreHostile) return null;
        return reading.ClosenessOf(whom, to) switch
        {
            { Tie: not null } => Closest.Relative,
            { Bond: Bond.BestFriends } => Closest.BestFriend,
            { } => Closest.Partner,
            null => pair.AreFriendly || reading.OpinionOf(whom, to) >= reading.The<RelationNumbers>().OnTerms ? Closest.Comrade : null,
        };
    }
}
