using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>What there is in the life of the player's own person.</summary>
public enum OfYours { LoveInterest, Spouse, TryingForAChild, GrownUpChild }

/// <summary>As it is now. A grown-up child is one of them who came home.</summary>
public sealed record YouHave(OfYours What) : Condition;

/// <summary>The player's own person is in no romance by itself: the player chooses whom to court, and proposes.</summary>
public static class YourMarriage
{
    private static readonly Derived<TheGame, Id<Unit>?> You = new("the player's own person", (reading, _) => reading.Mercs().Select(merc => (Id<Unit>?)merc).FirstOrDefault(merc => reading.Unit(merc!.Value).IsAvatar));

    /// <summary>The player's own person. None: there is none in this company.</summary>
    public static Id<Unit>? Avatar(this Reading reading) => reading.Get(You);

    public static Courtship Courtship(this Reading reading) => reading.Of(RelationState.Courtship.Part);

    /// <summary>These two are the player's own person and their Love Interest.</summary>
    internal static bool AreCourting(this Reading reading, Id<Unit> a, Id<Unit> b) => reading.Courtship().LoveInterest is { } love && PairOf.These(a, b).Equals(PairOf.These(love, reading.Avatar()!.Value));

    internal static void Add(Registry to)
    {
        to.Command<ChooseLoveInterest>(WhyNotCourt, (change, choose) => Set(change, court => court with { LoveInterest = choose.Unit }));
        to.Command<ForgetLoveInterest>((reading, _) => WhyNotGoOn(reading), (change, _) => Set(change, court => court with { LoveInterest = null }));
        to.Command<Propose>(
            (reading, _) => WhyNotGoOn(reading) ?? (reading.PairAt(reading.Avatar()!.Value, reading.Courtship().LoveInterest!.Value).Status < reading.The<RelationNumbers>().Love.From ? Refusal.Because("relations/no-friends-yet") : null),
            (change, _) =>
            {
                Set(change, court => court with { HasProposed = true });
                change.Tell(new WeddingDue(change.Now.Avatar()!.Value, change.Now.Courtship().LoveInterest!.Value));
            });
        to.Command<TryForAChild>(
            (reading, _) => SpouseOf(reading) is null ? Refusal.Because("relations/you-are-not-married") : null,
            (change, set) => Set(change, court => court with { TriesForAChild = set.Try }));
        to.Condition<YouHave>(Has);
        to.Offer<Id<Unit>>((reading, unit) => reading.Unit(unit) switch
        {
            { IsAvatar: true } => [new TryForAChild(!reading.Courtship().TriesForAChild)],
            { Standing: Standing.Merc } when reading.Avatar() is not null => reading.Courtship().LoveInterest == unit ? [new Propose(), new ForgetLoveInterest()] : [new ChooseLoveInterest(unit)],
            _ => [],
        });
    }

    private static bool Has(Reading reading, YouHave asked, Cast _) => asked.What switch
    {
        OfYours.LoveInterest => reading.Courtship().LoveInterest is not null,
        OfYours.Spouse => SpouseOf(reading) is not null,
        OfYours.TryingForAChild => reading.Courtship().TriesForAChild,
        _ => reading.Avatar() is { } you && reading.PersonOf(you) is { } yours && reading.ChildrenOf(yours).Select(reading.Person).Any(child => child is { SentAway: not null, Unit: { } home } && reading.IsHere(home)),
    };

    /// <summary>The wedding was held, or there will be none.</summary>
    internal static void CourtsNobody(Change change) => Set(change, court => court with { LoveInterest = null, HasProposed = false });

    /// <summary>Somebody isn't here any more: nobody courts them, and nobody tries for a child with them.</summary>
    internal static void Left(Change change, Id<Unit> unit)
    {
        if (change.Now.Courtship().LoveInterest == unit) CourtsNobody(change);
        if (change.Now.Courtship().TriesForAChild && (SpouseOf(change.Now) is not { } spouse || spouse == unit)) Set(change, court => court with { TriesForAChild = false });
    }

    /// <summary>A wedding has made step-family of the two: nothing comes of it.</summary>
    internal static void EndIfFamily(Change change)
    {
        if (change.Now.Courtship().LoveInterest is { } love && change.Now.AreStepFamily(change.Now.Avatar()!.Value, love)) CourtsNobody(change);
    }

    private static Id<Unit>? SpouseOf(Reading reading) => reading.Avatar() is { } you ? reading.PartnerOf(you) : null;

    private static Refusal? WhyNotCourt(Reading reading, ChooseLoveInterest choose)
    {
        if (reading.WhyNotHere(choose.Unit) is { } gone) return gone;
        if (reading.Avatar() is not { } you || choose.Unit == you || reading.Unit(choose.Unit).Standing != Standing.Merc) return Refusal.Because("relations/no-merc-to-court");
        if (reading.IsTaken(you)) return Refusal.Because("relations/you-are-married");
        if (reading.Courtship().HasProposed) return Refusal.Because("relations/you-have-proposed");
        if (reading.Courtship().LoveInterest == choose.Unit) return Refusal.Because("relations/courts-already");
        if (reading.IsTaken(choose.Unit)) return Refusal.Because("relations/has-a-partner");
        if (!reading.MayPair(you, choose.Unit)) return Refusal.Because("relations/is-family");
        return reading.HeartOf(choose.Unit).Likes(reading.Unit(you).Gender) ? null : Refusal.Because("relations/does-not-look-at-you");
    }

    private static Refusal? WhyNotGoOn(Reading reading) => reading.Courtship() switch
    {
        { HasProposed: true } => Refusal.Because("relations/you-have-proposed"),
        { LoveInterest: null } => Refusal.Because("relations/courts-nobody"),
        _ => null,
    };

    private static void Set(Change change, Func<Courtship, Courtship> otherwise) => change.Set(RelationState.Courtship, otherwise(change.Now.Courtship()));
}
