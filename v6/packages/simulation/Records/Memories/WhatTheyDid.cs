using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;
using Done = Misfits.Work.Done;
using Healed = Misfits.Units.Healed;

namespace Misfits.Records;

/// <summary>What people did, learned and got for it: quests, wounds, lessons, levels, epithets, years with us.</summary>
internal static class WhatTheyDid
{
    public static void Add(Registry to)
    {
        to.Hear<QuestEnded>((change, ended) => ComeHome(change, ended.Walk));
        to.Hear<SideQuestDone>((change, done) =>
        {
            if (done.SideQuest is { Asks: AsksLoan, Who: { } lent }) change.Remember(Happening.LentOut, [new(lent, RoleIn.Subject)]);
        });
        to.Hear<Wounded>((change, wounded) => change.Remember(Happening.Wounded, [new(wounded.Unit, RoleIn.Subject)], memory =>
            !wounded.IsAtHome && change.Now.WalkNow() is { } walk && walk.Has(wounded.Unit) ? At(change.Now, memory with { About = Of(wounded.Wound) }, walk.Quest) : memory with { About = Of(wounded.Wound) }));
        to.Hear<Healed>((change, healed) => change.Remember(Happening.Healed, WithHelper(healed.Unit, healed.By), memory => memory with { About = Of(healed.Wound) }));
        to.Hear<LessonFinished>((change, lesson) => change.Remember(Happening.LessonFinished, WithHelper(lesson.Pupil, lesson.Teacher), memory => memory with { About = new AboutSkill(lesson.Skill) }));
        to.Hear<SkillLevelRose>((change, rose) => ReachLevel(change, rose));
        to.Hear<StarChanged>((change, changed) =>
        {
            if (changed.To > changed.From) change.Remember(Happening.StarGained, [new(changed.Unit, RoleIn.Subject)], memory => memory with { About = new AboutSkill(changed.Skill, Star: changed.To) });
        });
        to.Hear<SkillAdded>((change, added) => change.Remember(Happening.SkillLearned, [new(added.Unit, RoleIn.Subject)], memory => memory with { About = new AboutSkill(added.Skill) }));
        to.Hear<EpithetEarned>((change, earned) => change.Remember(Happening.EpithetEarned, [new(earned.Unit, RoleIn.Subject)], memory => memory with { About = new AboutEpithet(earned.Epithet) }));
        to.Hear<GoodFirstMade>((change, made) => change.Remember(Happening.FirstOfAGood, WhoMade(change.Now, made.Good), memory => memory with { About = new AboutGood(made.Good) }));
        // Whoever comes with a high level is the first of us at it.
        to.Hear<UnitJoined>((change, joined) => NoteLevels(change, joined.Unit));
        to.Hear<StandingChanged>((change, changed) => NoteLevels(change, changed.Unit));
    }

    /// <summary>At the end of a week: who has been here a round number of years.</summary>
    public static void CountYears(Change change)
    {
        int ofAYear = change.Now.WeeksInYear();
        foreach (Id<Unit> unit in change.Now.Company())
            if (Math.DivRem(change.Now.WeeksWithUs(unit), ofAYear) is (var years, 0) && change.Now.KindOf(Happening.YearsWithUs, number: years) is { } kind)
                change.Remember(kind, [new(unit, RoleIn.Subject)], memory => memory with { About = new AboutYears(years) });
    }

    private static void ComeHome(Change change, Walk walk)
    {
        Reading now = change.Now;
        Quest quest = walk.Quest;
        Firsts firsts = now.Of(RecordState.Firsts.Part);
        Threat? threat = now.ThreatOf(quest.Id);
        bool isFirst = walk.IsWon && !firsts.Won.Contains(quest.Difficulty), isRaid = walk.IsWon && threat is Raiders or Collectors;
        if (isFirst) change.Set(RecordState.Firsts, firsts with { Won = [.. firsts.Won, quest.Difficulty] });
        // That they brought somebody back is what they remember of it.
        if (walk.IsWon && !isFirst && threat is Runaway) return;
        MemoryKind kind = new[] { isFirst ? now.KindOf(Happening.FirstWin, quest.Difficulty) : null, isRaid ? now.KindOf(Happening.RaidBeaten) : null, now.KindOf(walk.IsWon ? Happening.QuestWon : Happening.QuestLost, quest.Difficulty) }
            .OfType<MemoryKind>().MaxBy(one => one.Rarest())!;
        change.Remember(kind, walk.Squad.Select(walker => new Witness(walker.Unit, RoleIn.Squad)).ToSeq(), memory => At(now, memory, quest) with { Story = now.StoryOfCard(quest.Id)?.Id });
    }

    private static Memory At(Reading reading, Memory memory, Quest quest) => memory with { Place = quest.Place, Where = reading.CalledOf(quest) };

    private static void ReachLevel(Change change, SkillLevelRose rose)
    {
        AboutSkill reached = new(rose.Skill, rose.Level);
        bool isFirst = change.Now.Unit(rose.Unit).Standing == Standing.Merc && IsFirst(change.Now, reached);
        if (change.Now.KindOf(isFirst ? Happening.FirstAtLevel : Happening.LevelReached, number: rose.Level) is not { } kind) return;
        if (isFirst) Note(change, [reached]);
        change.Remember(kind, [new(rose.Unit, RoleIn.Subject)], memory => memory with { About = reached });
    }

    private static void NoteLevels(Change change, Id<Unit> unit)
    {
        if (change.Now.Unit(unit).Standing != Standing.Merc) return;
        Note(change, [.. from skill in change.Now.SkillsOf(unit) from level in Enumerable.Range(1, skill.Value.Level) let has = new AboutSkill(skill.Key, level) where IsFirst(change.Now, has) select has]);
    }

    /// <summary>Of a level that is worth it.</summary>
    private static bool IsFirst(Reading reading, AboutSkill reached) => reading.KindOf(Happening.FirstAtLevel, number: reached.Level) is not null && !reading.Of(RecordState.Firsts.Part).Levels.Contains(reached);

    private static void Note(Change change, Seq<AboutSkill> reached)
    {
        Firsts firsts = change.Now.Of(RecordState.Firsts.Part);
        if (reached.Count > 0) change.Set(RecordState.Firsts, firsts with { Levels = [.. firsts.Levels, .. reached] });
    }

    internal static Seq<Witness> WhoMade(Reading reading, Key<Good> good) => reading.Buildings().Select(building => reading.LastWork(building.Kind)).OfType<Done>()
        .Where(done => done.Made.Any(made => made.What == Holdings.Of(good))).SelectMany(done => done.Parts).Select(part => new Witness(part.Unit, RoleIn.Subject)).ToSeq();

    private static Seq<Witness> WithHelper(Id<Unit> unit, Id<Unit>? by) => by is { } helper ? [new(unit, RoleIn.Subject), new(helper, RoleIn.Helper)] : [new(unit, RoleIn.Subject)];

    private static AboutWound Of(Injury wound) => new(wound.Kind, wound.Star, wound.Name);
}
