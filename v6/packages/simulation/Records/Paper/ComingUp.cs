using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Retirement;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>Something of the weeks to come that is known already.</summary>
/// <param name="In">So many weeks must end until it is so.</param>
public abstract record Foreseen(int In);

public sealed record SeasonBegins(int In, Key<Season> Season) : Foreseen(In);

/// <summary>Raiders or collectors strike, or somebody who ran away is gone for good: the last week to do something about it ends.</summary>
public sealed record ThreatEnds(int In, Id<Quest> Card, Threat Threat) : Foreseen(In);

/// <summary>As things stand now.</summary>
public sealed record LessonEnds(int In, Id<Unit> Pupil, Key<Skill> Skill) : Foreseen(In);

/// <summary>Nobody has promised them anything yet.</summary>
public sealed record SideQuestsLapse(int In, int Many) : Foreseen(In);

/// <summary>It is born, or comes home as one of us.</summary>
public sealed record ChildComes(int In, Id<Child> Child, ChildStage From) : Foreseen(In);

public sealed record ComesBack(int In, Id<Unit> Unit) : Foreseen(In);

public static class WhatComesUp
{
    /// <param name="weeks">So far ahead.</param>
    /// <returns>The nearest first, and of these what threatens us.</returns>
    public static Seq<Foreseen> ComingUp(this Reading reading, int weeks) =>
        All(reading, weeks).Where(one => one.In <= weeks).OrderBy(one => one.In).ThenBy(one => one is not ThreatEnds).ToSeq();

    private static IEnumerable<Foreseen> All(Reading reading, int weeks)
    {
        int now = reading.Week();
        IEnumerable<Foreseen> seasons = Enumerable.Range(1, weeks).Where(ahead => reading.WeekOfSeason(now + ahead) == 1).Select(ahead => new SeasonBegins(ahead, reading.SeasonOf(now + ahead).Key));
        IEnumerable<Foreseen> threats = reading.Board().Where(card => reading.ThreatOf(card.Id) is not null).Select(card => new ThreatEnds(card.LastWeek - now + 1, card.Id, reading.ThreatOf(card.Id)!));
        IEnumerable<Foreseen> lessons = reading.AllLessons().Where(lesson => lesson.Aim is LearnSkill && reading.ProspectOf(lesson) is { Waits: Waits.No, Weeks: not null })
            .Select(lesson => new LessonEnds(reading.ProspectOf(lesson)!.Weeks!.Value, lesson.Pupil, ((LearnSkill)lesson.Aim).Skill));
        IEnumerable<Foreseen> requests = reading.SideQuests().Where(quest => !quest.IsPromised).GroupBy(quest => quest.LastWeek).Select(lapse => new SideQuestsLapse(lapse.Key - now + 1, lapse.Count()));
        IEnumerable<Foreseen> children = reading.ChildrenToCome().Where(child => child.Stage is ChildStage.Expected or ChildStage.Away && child.Next > now).Select(child => new ChildComes(child.Next!.Value - now, child.Id, child.Stage));
        return [.. seasons, .. threats, .. lessons, .. requests, .. children, .. reading.WhoComesBack() is { } back ? [new ComesBack(1, back)] : Array.Empty<Foreseen>()];
    }
}
