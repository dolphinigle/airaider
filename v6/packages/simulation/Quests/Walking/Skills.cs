using Misfits.Core;
using Misfits.Fight;
using Misfits.Items;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Quests;

/// <param name="Room">Its number, from 0.</param>
public sealed record CheckAhead(int Room, Id<Unit> By, Key<Skill> Skill, Share Chance);

/// <summary>Who does what in a squad, and how well. All of it can be asked for a squad that is only tried.</summary>
public static class Skills
{
    /// <summary>Who tries at this skill: the best, and of the same the first.</summary>
    public static Id<Unit> GoesFor(this Reading reading, Key<Skill> skill, Seq<Id<Unit>> squad) => squad.MaxBy(unit => reading.WorkingLevel(unit, skill).Total);

    /// <summary>How likely they pass. A rope adds to it and a map doubles it, whoever of the squad carries them.</summary>
    public static Share CheckChance(this Reading reading, Id<Unit> unit, Key<Skill> skill, int questLevel, Seq<Key<BattleItem>> pack)
    {
        CheckNumbers numbers = reading.The<QuestNumbers>().Check;
        Share chance = numbers.AtItsLevel - numbers.EachLevelMore + (Unrounded.Of(reading.WorkingLevel(unit, skill).Total) / Unrounded.Of(questLevel) * numbers.EachLevelMore).ToShare();
        chance = Within(chance);
        HelpsAtChecks[] helps = [.. pack.Distinct().SelectMany(item => reading.Def(item).Does).OfType<HelpsAtChecks>()];
        chance = helps.Aggregate(chance, (sum, help) => sum + help.Plus);
        return Within(helps.Aggregate(chance, (all, help) => all * help.Times));

        Share Within(Share one) => one < numbers.Least ? numbers.Least : one > numbers.Most ? numbers.Most : one;
    }

    /// <summary>Every check of a quest: who of this squad would try, and how likely they pass.</summary>
    public static Seq<CheckAhead> ChecksAhead(this Reading reading, Quest quest, Seq<Goer> squad)
    {
        Seq<Id<Unit>> units = squad.Select(goer => goer.Unit).ToSeq();
        Seq<Key<BattleItem>> pack = squad.Select(goer => goer.Item).OfType<Key<BattleItem>>().ToSeq();
        return [.. from one in quest.Rooms.Index()
                   let check = one.Item as CheckRoom
                   where check is not null
                   let best = reading.GoesFor(check.Skill, units)
                   select new CheckAhead(one.Index, best, check.Skill, reading.CheckChance(best, check.Skill, quest.Level, pack))];
    }

    /// <summary>What makes each of them hit harder or softer all quest long, in the squad's order.</summary>
    public static Seq<Seq<Factor>> SquadFactors(this Reading reading, Quest quest, Seq<Id<Unit>> squad)
    {
        QuestNumbers numbers = reading.The<QuestNumbers>();
        return squad.Select(unit =>
        {
            List<Factor> factors = [];
            Seq<Id<Unit>> others = squad.Where(other => other != unit).ToSeq();
            if (reading.HasFriendAmong(unit, others)) factors.Add(new(Line.Of("quests/factors/friend"), Share.All + numbers.Friend));
            if (reading.HasRivalAmong(unit, others)) factors.Add(new(Line.Of("quests/factors/rival"), Share.All + numbers.Rival));
            foreach (Id<Unit> other in others)
                if (reading.Raise(QuestsModule.LeadsSquad, other, Share.All).Total is var leads && leads != Share.All) factors.Add(new(Line.Of("quests/factors/leader", ("who", new Somebody(other))), leads));
            if (quest.Odd is { } odd) factors.Add(new(Line.Of(Answers(reading, unit, odd) ? "quests/factors/odd-answered" : "quests/factors/odd"), odd.Damage * (Answers(reading, unit, odd) ? odd.Answered : Share.All)));
            return factors.ToSeq();
        }).ToSeq();
    }

    /// <summary>Their skill for fighting. Whoever has none makes do with what they do best.</summary>
    internal static Key<Skill> FightsWith(this Reading reading, Id<Unit> unit) => reading.AttackOf(unit) is { IsImprovised: false } attack ? attack.Class : reading.Unit(unit).MainSkill;

    private static bool Answers(Reading reading, Id<Unit> unit, Odd odd) => odd.Skill == reading.FightsWith(unit) || odd.People == reading.Unit(unit).People;
}
