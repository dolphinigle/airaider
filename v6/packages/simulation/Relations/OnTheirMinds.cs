using Misfits.Core;
using Misfits.Needs;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>The moods that come of other people.</summary>
internal static class OnTheirMinds
{
    /// <summary>What the week together did, whom they love, and who of their family is held here.</summary>
    public static void Set(Change change, Circle circle, Seq<Together> groups)
    {
        MoodsGiven moods = circle.Numbers.Moods;
        foreach (Heart one in circle.People)
        {
            Seq<Id<Unit>>[] with = [.. groups.Where(group => group.People.Contains(one.Unit)).Select(group => group.People)];
            if (with.Any(others => change.Now.HasFriendAmong(one.Unit, others))) change.GiveMood(one.Unit, moods.WithAFriend);
            if (with.Any(others => change.Now.HasRivalAmong(one.Unit, others))) change.GiveMood(one.Unit, moods.BesideARival);
            if (change.Now.PartnerOf(one.Unit) is { } partner) GiveLove(change, circle, one.Unit, partner);
            bool areHeld = change.Now.RelativesOf(one.Unit).Any(relative => relative.Unit is { } unit && change.Now.Unit(unit).Standing is Standing.Captive or Standing.Thrall);
            if (areHeld == change.Now.MoodsNow(one.Unit).Any(mood => mood.Kind == moods.KinInChains)) continue;
            if (areHeld) change.GiveMood(one.Unit, moods.KinInChains);
            else change.EndMood(one.Unit, moods.KinInChains);
        }
    }

    /// <summary>To everybody who had ties with somebody who is gone from among us.</summary>
    public static void Miss(Change change, Id<Unit> gone)
    {
        MoodsGiven moods = change.Now.The<RelationNumbers>().Moods;
        foreach (Side side in change.Now.SidesOf(gone))
        {
            if (!change.Now.IsOfTheCompany(side.Other)) continue;
            if (side.Pair.IsTie) change.GiveMood(side.Other, side.Pair.IsCouple ? moods.PartnerGone : side.Pair.AreFriendly ? moods.FriendGone : moods.RivalGone);
        }
        foreach (Relative relative in change.Now.RelativesOf(gone))
            if (relative.Unit is { } unit && change.Now.IsOfTheCompany(unit)) change.GiveMood(unit, moods.RelativeGone);
    }

    /// <summary>For this week alone: next week they think of each other as they do then.</summary>
    private static void GiveLove(Change change, Circle circle, Id<Unit> unit, Id<Unit> partner)
    {
        Amount most = circle.Numbers.LoveAtMost, points = circle.Between(unit, partner).Opinion * circle.Numbers.LoveForOpinion;
        points = points > most ? most : points < -most ? -most : points;
        if (points != Amount.Zero) change.GiveMood(unit, circle.Numbers.Moods.MyLove, points, weeks: 1);
    }
}
