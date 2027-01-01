using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;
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
}
