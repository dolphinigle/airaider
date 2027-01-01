using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>Who can ever be a couple. Whoever pairs two people, or tells of two, asks here.</summary>
public static class Pairing
{
    /// <summary>Never relatives, however far; no step-family; nobody who saw the other leave as a child; no two thralls and no captive.</summary>
    public static bool MayPair(this Reading reading, Id<Unit> a, Id<Unit> b) =>
        a != b && reading.IsOfTheCompany(a) && reading.IsOfTheCompany(b)
        && (reading.Unit(a).Standing == Standing.Merc || reading.Unit(b).Standing == Standing.Merc)
        && reading.KinTie(a, b) is null
        && !reading.AreStepFamily(a, b) && !AreTheirChildrenMarried(reading, a, b)
        && !SawThemLeave(reading, a, b) && !SawThemLeave(reading, b, a);

    /// <summary>Who shares their life now, here in the company.</summary>
    public static Id<Unit>? PartnerOf(this Reading reading, Id<Unit> unit) => reading.SidesOf(unit).Where(side => side.Pair.IsCouple).Select(side => (Id<Unit>?)side.Other).FirstOrDefault();

    /// <summary>A couple, and be it with somebody who is retired: they want nobody else.</summary>
    internal static bool IsTaken(this Reading reading, Id<Unit> unit) => reading.EverySideOf(unit).Any(side => side.Pair.IsCouple);

    internal static bool AreStepFamily(this Reading reading, Id<Unit> a, Id<Unit> b) => IsStepFamily(reading, a, b) || IsStepFamily(reading, b, a);

    /// <summary>A wedding of these two would make step-family of a married couple.</summary>
    private static bool AreTheirChildrenMarried(Reading reading, Id<Unit> a, Id<Unit> b)
    {
        if (reading.PersonOf(a) is not { } one || reading.PersonOf(b) is not { } other) return false;
        Seq<Id<Person>> theirs = reading.ChildrenOf(other);
        return reading.ChildrenOf(one).Any(child => reading.Person(child).MarriedTo.Any(theirs.Contains));
    }

    /// <summary>The other is or was a partner of one of their parents, or a child of such a partner.</summary>
    private static bool IsStepFamily(Reading reading, Id<Unit> child, Id<Unit> other)
    {
        if (reading.PersonOf(child) is not { } person || reading.PersonOf(other) is not { } asked) return false;
        return reading.Person(person).Parents.SelectMany(reading.PartnersEverOf).Any(partner => partner == asked || reading.ChildrenOf(partner).Contains(asked));
    }

    private static bool SawThemLeave(Reading reading, Id<Unit> child, Id<Unit> other) =>
        reading.PersonOf(child) is { } person && reading.Person(person).SentAway is { } week && reading.Unit(other).Joined <= week;
}
