using Misfits.Asks;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Retirement;

/// <summary>Makes the life after the company.</summary>
public static class Epilogues
{
    private const int Coin = 2;

    /// <summary>
    /// When somebody is to retire: what becomes of them, and who says something about it. Dealt from what is written, and the AI is asked for a better one.
    /// It is made now, not when they leave, so that the AI has the time the week takes; nothing shows it before the paper.
    /// </summary>
    /// <param name="memories">Theirs, the oldest first.</param>
    public static void WriteEpilogue(this Change change, Id<Unit> unit, Seq<Remembered> memories)
    {
        Remark? remark = WhoSpeaks.About(change, unit, isBack: false);
        if (change.Now.EpilogueOf(unit) is null)
        {
            Dice dice = change.Dice("epilogue", unit.Number);
            Seq<Remembered> told = Remembering.WhatALetterTells(change.Now, dice, memories);
            change.Put(RetirementState.Epilogues, unit, Deal(change.Now, dice, unit, told));
            change.Ask(new AfterTheCompany(unit), EpilogueDealt.About(change.Now, unit, told, remark), standIn: [], AskedFor.NextRound);
        }
        change.ChangeNews(news => news with { Leaver = new(unit, remark) });
    }

    /// <summary>One of the paper's titles for a job, with their name in it.</summary>
    internal static Said TitleOf(Reading reading, Dice dice, Id<Unit> unit, Key<NewJob> job, string turn) =>
        reading.WordOf(job, $"{turn}-{1 + dice.Below(NewJob.Titles)}") with { With = [new("name", new Somebody(unit))] };

    /// <summary>At work they are shown at the craft they were drawn with, so that must be their new one.</summary>
    internal static HomePose PoseOf(Reading reading, Id<Unit> unit, Key<NewJob> job, HomePose pose)
    {
        Look look = reading.Def(reading.Unit(unit).Look);
        Key<Skill> craft = look.Skill ?? reading.Def(look.Style!.Value).Class;
        return pose == HomePose.Work && !reading.Def(job).Skills.Contains(craft) ? HomePose.Idle : pose;
    }

    private static Epilogue Deal(Reading reading, Dice dice, Id<Unit> unit, Seq<Remembered> told)
    {
        LetterVoice voice = Voices.Of(reading, unit);
        (Key<Skill> best, bool isMaster) = Voices.BestOf(reading, unit);
        Seq<Life> lives = voice.LivesOf(best, isMaster);
        int number = dice.Below(lives.Count);
        Life life = lives[number];
        return new(
            life.Job,
            life.Home,
            dice.Pick(reading.Def(life.Home).Zones),
            PoseOf(reading, unit, life.Job, life.Pose),
            TitleOf(reading, dice, unit, life.Job, "retires"),
            new WrittenLetter(voice.Key, new(best, isMaster, number), GreetingOf(reading, dice, voice), told.Select(one => new ToldMemory(one.Of, dice.Below(reading.Def(one.Of).Versions), one.With)).ToSeq()));
    }

    /// <summary>Half the time one that goes with any life: none twice before all of them were read.</summary>
    private static int? GreetingOf(Reading reading, Dice dice, LetterVoice voice)
    {
        if (dice.Below(Coin) == 0) return null;
        int[] read = new int[voice.Greetings];
        foreach (Epilogue other in reading.Of(RetirementState.Epilogues.Table).Values)
            if (other.Letter is WrittenLetter { Greeting: { } greeting } letter && letter.Voice == voice.Key && greeting < read.Length) read[greeting]++;
        return dice.Pick(Enumerable.Range(0, read.Length).Where(greeting => read[greeting] == read.Min()).ToSeq());
    }
}

/// <summary>Who writes which letters.</summary>
internal static class Voices
{
    private static readonly Index<(Key<Archetype>, Gender), LetterVoice> All = new("voices of letters", reading => reading.Defs<LetterVoice>(), voice => (voice.Archetype, voice.Gender));

    public static LetterVoice Of(Reading reading, Id<Unit> unit)
    {
        Unit who = reading.Unit(unit);
        return reading.At(All, (who.Archetypes[0], who.Gender)).Single();
    }

    /// <summary>What they do best as they leave, and whether they are a master of it. Of several as good, their main one.</summary>
    public static (Key<Skill> Skill, bool IsMaster) BestOf(Reading reading, Id<Unit> unit)
    {
        (Key<Skill> best, OwnSkill own) = reading.SkillsOf(unit).OrderByDescending(skill => skill.Value.Level).ThenByDescending(skill => skill.Key == reading.Unit(unit).MainSkill).First();
        return (best, own.Level >= reading.The<RetirementNumbers>().MasterFrom);
    }
}
