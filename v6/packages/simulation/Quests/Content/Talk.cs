using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>What is said on a quest, and when it is true. The lines themselves are those of the people who speak.</summary>
/// <param name="SpeakBefore">Before a room without a check, unless it is the last one, somebody speaks so often.</param>
/// <param name="Sure">From this chance on whoever tries a check thinks it will work.</param>
/// <param name="Unhurt">Nobody was hurt: everybody has at least so much of their HP left.</param>
/// <param name="Close">It was close for whoever has less than this left.</param>
/// <param name="Quick">A fight that was won within this time was a quick one. From when it is a long one is Fight's to say.</param>
/// <param name="Feats">What somebody can do or suffer in a fight that is worth a word.</param>
/// <param name="Envoys">What is answered to the envoy of each country.</param>
/// <param name="LongestLine">Letters, of the AI's.</param>
/// <param name="LongestName">Letters, of a foe's from the AI.</param>
public sealed record QuestTalk(
    Key<QuestTalk> Key,
    Share SpeakBefore,
    Share Sure,
    Share Unhurt,
    Share Close,
    Time Quick,
    FeatNumbers FeatsFrom,
    Seq<FeatTold> Feats,
    ImmutableSortedDictionary<Key<Country>, Key<Moment>> Envoys,
    LeavingMoments Leaving,
    OnTheWayMoments OnTheWay,
    HomeMoments Home,
    int LongestLine,
    int LongestName) : IRow<QuestTalk>
{
    internal FeatTold Of(Feat feat) => Feats.First(one => one.Feat == feat);
}

/// <summary>From when on it is worth a word.</summary>
/// <param name="Blocked">Somebody blocked so much of another's HP for them.</param>
/// <param name="Healed">Or gave them so much of it back,</param>
/// <param name="AlmostDown">as they had less than this. Whoever strikes the last foe down with less than this did it with their last strength.</param>
/// <param name="HugeBlow">One blow took so much.</param>
/// <param name="Barely">They stand at the end with less than this.</param>
/// <param name="Many">So many foes struck down by one in one fight.</param>
public sealed record FeatNumbers(Share Blocked, Share Healed, Share AlmostDown, Share HugeBlow, Share Barely, int Many);

/// <param name="Weight">How likely it is the one that is told, beside the others of the same fight.</param>
public sealed record FeatTold(Feat Feat, int Weight, Key<Moment> Moment);

/// <summary>As they leave.</summary>
/// <param name="Shout">What anybody says as they set off.</param>
/// <param name="Plain">Where nothing is special about it.</param>
/// <param name="ByDifficulty">Where there is something to say about it.</param>
/// <param name="Strange">What lies on the quest and makes it a bad time to go.</param>
/// <param name="CouldBeHurt">Somebody would fall if the foes hit as much harder as makes a quest safe;</param>
/// <param name="LikelyHurt">if all goes as it does on average;</param>
/// <param name="SurelyHurt">even if they hit as softly as makes a quest hopeless.</param>
public sealed record LeavingMoments(
    Key<Moment> Shout,
    Key<Moment> Plain,
    ImmutableSortedDictionary<Key<Difficulty>, Key<Moment>> ByDifficulty,
    Seq<Key<QuestCondition>> Strange,
    Key<Moment> StrangeTime,
    Key<Moment> FortAttacked,
    Key<Moment> ToughFoes,
    Key<Moment> CouldBeHurt,
    Key<Moment> LikelyHurt,
    Key<Moment> SurelyHurt,
    Key<Moment> WantsMySkill,
    Key<Moment> WantsAnotherSkill,
    Key<Moment> WantsMyPeople,
    Key<Moment> WantsOthers,
    Key<Moment> NoFighter,
    Key<Moment> Packed,
    Key<Moment> WrongPlace,
    Key<Moment> SuitsMe,
    Key<Moment> WorriesMe);

/// <summary>Before and after a room. What is said before a fight has the name of the enemy.</summary>
/// <param name="ToThing">As they step up to a curio, also to an animal.</param>
public sealed record OnTheWayMoments(
    Key<Moment> ToThing,
    Key<Moment> ToPerson,
    Key<Moment> SomebodyFell,
    Key<Moment> Hurt,
    Key<Moment> FelledBoss,
    Key<Moment> PackedHelped,
    Key<Moment> Close,
    Key<Moment> DidMost,
    Key<Moment> Unhurt,
    Key<Moment> Long,
    Key<Moment> Quick,
    Key<Moment> Won,
    Key<Moment> Ran);

/// <summary>Once they are home. "Other" is said of somebody else.</summary>
public sealed record HomeMoments(
    Key<Moment> EasyBoss,
    Key<Moment> EasyBossOther,
    Key<Moment> HardBoss,
    Key<Moment> HardBossOther,
    Key<Moment> BeatenByBoss,
    Key<Moment> DidMostOther,
    Key<Moment> TookBlowsOther,
    Key<Moment> GreatOther,
    Key<Moment> Hurt,
    Key<Moment> HurtOther,
    Key<Moment> NearlyDied,
    Key<Moment> NearlyDiedOther,
    Key<Moment> Passed,
    Key<Moment> PassedOther,
    Key<Moment> Failed,
    Key<Moment> FailedOther,
    Key<Moment> AllPay,
    Key<Moment> PartPay,
    Key<Moment> NoPay,
    Key<Moment> Found,
    Key<Moment> PackedWorth,
    Key<Moment> PackedIdle,
    Key<Moment> PackedYetHurt,
    Key<Moment> Good,
    Key<Moment> Costly,
    Key<Moment> Lost,
    Key<Moment> TurnedBack);
