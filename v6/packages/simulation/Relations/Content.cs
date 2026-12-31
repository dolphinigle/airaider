using Misfits.Core;
using Misfits.Needs;

namespace Misfits.Relations;

/// <summary>What the trait of this name does to feelings. A trait without a row does nothing to them.</summary>
public sealed record TraitInLove(Key<TraitInLove> Key) : IRow<TraitInLove>
{
    /// <summary>What it adds to the opinion of who could fall for them.</summary>
    public int Looks { get; init; }
    /// <summary>What it adds to everybody's opinion of them, and to theirs of everybody.</summary>
    public int Manner { get; init; }
    /// <summary>How often they fall in love.</summary>
    public Share FallsInLove { get; init; } = Share.All;
    /// <summary>With somebody of their own gender. Less than all: those aren't whom they look at.</summary>
    public Share SameGender { get; init; } = Share.All;
    public Share OtherGender { get; init; } = Share.All;
    /// <summary>How often a couple breaks up in which one has it.</summary>
    public Share BreaksUp { get; init; } = Share.All;
    /// <summary>How often a couple has a child in which one has it.</summary>
    public Share HasChildren { get; init; } = Share.All;
}

/// <summary>What one relative is to another, by the nearest ancestor both have.</summary>
[Words("name", MayHave = ["woman"])]
public sealed record Tie(Key<Tie> Key, int Opinion) : IRow<Tie>
{
    /// <summary>So many steps up to that ancestor. None, with none down: whoever is further apart than any other row says.</summary>
    public int? Up { get; init; }
    /// <summary>And from there so many down to the relative.</summary>
    public int? Down { get; init; }
    /// <summary>How often a newcomer is this to somebody who is here, beside the others. None: never.</summary>
    public int Weight { get; init; }
}

/// <param name="Courting">Between the player's own person and their Love Interest.</param>
/// <param name="Expecting">A child together, until it is born.</param>
/// <param name="ChildTogether">From its birth on, for good.</param>
/// <param name="Most">It lies between this and as much below nothing.</param>
/// <param name="SidesOfADie">Two dice make the spark; it is nothing on average.</param>
public sealed record ChemistryNumbers(int SharedTrait, int OppositeTraits, int SameBackground, int SamePeople, int Kin, int Couple, int FormerCouple, int Courting, int Expecting, int ChildTogether, int Most, int SidesOfADie);

/// <param name="Good">So many meetings go well between two without any chemistry.</param>
/// <param name="Worth">A good one, in opinion; a bad one takes as much.</param>
/// <param name="Fades">In so many weeks, evenly.</param>
/// <param name="AtWork">How often two who work in the same building meet in a week.</param>
/// <param name="BeginsByTies">How often somebody seeks a meeting, by how many ties they have; the last for all above.</param>
/// <param name="WeightByChemistry">Whom they seek: by how much chemistry there is, good or bad.</param>
/// <param name="OpinionForWeight">So much opinion, good or bad, counts once more.</param>
/// <param name="BusyTies">Who has so many seldom seeks or is sought by somebody new.</param>
public sealed record MeetingNumbers(
    Share Good, Share GoodByChemistry, Amount Worth, int Fades, Share AtWork, Seq<Share> BeginsByTies, Seq<int> WeightByChemistry, Amount OpinionForWeight, int BusyTies, Share Busy);

/// <param name="From">The opinion at which it begins; below nothing: at which it is reached going down.</param>
public sealed record StatusFrom(Status Status, Amount From);

public sealed record RomanceOpinions(int Lovers, int Engaged, int Married, int FormerLovers, int FormerSpouses)
{
    public int Of(RomanceStage stage) => stage switch
    {
        RomanceStage.Lovers => Lovers,
        RomanceStage.Engaged => Engaged,
        RomanceStage.Married => Married,
        RomanceStage.FormerLovers => FormerLovers,
        _ => FormerSpouses,
    };
}

/// <param name="From">What two must be to each other.</param>
/// <param name="Chance">After each good meeting.</param>
/// <param name="EngagedAbove">The opinion they need for so many weeks in a row.</param>
/// <param name="Engaged">How often, each week from then on.</param>
/// <param name="WeddingAfter">In weeks.</param>
public sealed record LoveNumbers(Status From, Share Chance, Amount EngagedAbove, int EngagedAfter, Share Engaged, int WeddingAfter);

/// <param name="Lovers">Under this opinion lovers are in trouble.</param>
/// <param name="NotBefore">So many weeks after it began.</param>
/// <param name="NoLoveFor">So many weeks after a break-up, for both.</param>
/// <param name="CalmAbove">So much over their line the trouble is forgotten.</param>
public sealed record BreakUpNumbers(Amount Lovers, Amount Married, Share Chance, Share WhenMarried, int NotBefore, int NoLoveFor, Amount CalmAbove);

/// <summary>All of it in weeks, but for the shares and opinions.</summary>
/// <param name="MarriedFor">Before a couple can have one.</param>
/// <param name="ForOpinion">How often a week, for each point of their opinion.</param>
/// <param name="AwayAtLeast">After its first birthday it grows up elsewhere.</param>
/// <param name="HeavyFor">Before the birth: she gets less done.</param>
/// <param name="OpinionAsParents">For good. While they expect another, that counts instead.</param>
public sealed record ChildNumbers(
    int MarriedFor, Share ForOpinion, int BornAfter, int OneYearAfter, int AwayAtLeast, int AwayAtMost, int HeavyFor, Share HeavyWork, int OpinionExpecting, int OpinionAsParents);

public sealed record MoodsGiven(
    Key<MoodKind> WithAFriend, Key<MoodKind> BesideARival, Key<MoodKind> MyLove, Key<MoodKind> FellInLove, Key<MoodKind> GotMarried, Key<MoodKind> AtTheWedding, Key<MoodKind> Dumped, Key<MoodKind> Divorced,
    Key<MoodKind> BrokeItOff, Key<MoodKind> PartnerGone, Key<MoodKind> FriendGone, Key<MoodKind> RelativeGone, Key<MoodKind> RivalGone, Key<MoodKind> KinInChains,
    Key<MoodKind> Pregnant, Key<MoodKind> WifeIsPregnant, Key<MoodKind> TryingForABaby, Key<MoodKind> ChildIsBorn, Key<MoodKind> ChildIsOne, Key<MoodKind> ChildIsHome,
    Key<MoodKind> BirthInTheCompany, Key<MoodKind> ChildCameHome);

/// <param name="Holds">A status is lost only so far beyond where it began.</param>
/// <param name="KinChance">That somebody new is family of a merc who is here.</param>
/// <param name="WorkBesideAFriend">What they get done more. A partner counts as a friend.</param>
/// <param name="JustMet">Who is here for fewer weeks has just met everybody.</param>
/// <param name="OnTerms">From this opinion on, good or bad, it is worth a word.</param>
/// <param name="LoveForOpinion">Points of mood for each point of opinion of a partner.</param>
public sealed record RelationNumbers(
    Key<RelationNumbers> Key,
    ChemistryNumbers Chemistry,
    MeetingNumbers Meetings,
    Seq<StatusFrom> Statuses,
    Amount Holds,
    RomanceOpinions OpinionByRomance,
    LoveNumbers Love,
    BreakUpNumbers BreakUp,
    ChildNumbers Children,
    Share KinChance,
    Share WorkBesideAFriend,
    Share WorkBesideARival,
    int JustMet,
    Amount OnTerms,
    Share LoveForOpinion,
    Amount LoveAtMost,
    MoodsGiven Moods) : IRow<RelationNumbers>;
