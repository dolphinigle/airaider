using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.TestCompany;

/// <summary>For whoever listens to what people did: it is made so, without a fight, a check or a doctor.</summary>
public static class Deeds
{
    /// <summary>A quest is over, and went like this.</summary>
    /// <param name="onTheWay">What else befell them there.</param>
    public static void ComesHome(this TestGame game, Walk walk, Action<Change>? onTheWay = null) => game.Do(change =>
    {
        change.Set(QuestState.Walk, new(walk));
        onTheWay?.Invoke(change);
        change.Tell(new QuestEnded(walk, Amount.Zero, []));
    });

    /// <summary>A wound of exactly this kind.</summary>
    public static Id<Injury> Wounds(this Change change, Id<Unit> unit, string kind, double stars)
    {
        Injury wound = new(change.NewId<Injury>(), unit, new(kind), Company.Stars(stars), 1, change.Now.Week());
        change.Put(UnitState.Injuries, wound.Id, wound);
        return wound.Id;
    }

    /// <summary>These skills and no others.</summary>
    public static void HasOnly(this TestGame game, Id<Unit> unit, params (string Skill, double Stars, int Level)[] skills) => game.Do(change => change.Put(UnitState.Skills, unit,
        skills.ToImmutableSortedDictionary(skill => new Key<Skill>(skill.Skill), skill => new OwnSkill(Company.Stars(skill.Stars), skill.Level, Amount.Zero))));

    /// <summary>The card is off the board, and this came of it.</summary>
    public static Seq<Fact> Ends(this TestGame game, Id<Quest> card, Ending how) => game.Do(change => change.TakeOff(card, how));

    /// <summary>So much Prestige was reached once, paid and told of, and is there now.</summary>
    public static void IsKnown(this TestGame game, int prestige) => game.Do(change =>
    {
        foreach (Rung rung in change.Now.Rungs().Where(rung => rung.At <= Amount.Of(prestige))) change.Put(PrestigeState.Rungs, rung.Key, new(change.Now.Week(), IsWaiting: false));
        change.Set(PrestigeState.Renown, change.Now.Of(PrestigeState.Renown.Part) with { AtHome = Amount.Of(prestige) });
    });

    /// <summary>This tier was reached, and its first reward comes with the news of it.</summary>
    public static void RewardWaits(this TestGame game, Tier tier) => game.Do(change => change.Put(PrestigeState.Rungs, tier.From!.Value, new(change.Now.Week(), IsWaiting: true)));
}
