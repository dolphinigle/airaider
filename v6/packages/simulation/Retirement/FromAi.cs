using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Retirement;

/// <summary>What is asked about somebody's life after the company. It is no request about them as one of us, which ends when they leave.</summary>
public sealed record AfterTheCompany(Id<Unit> Unit) : Whom;

/// <summary>Who says something about it, for the AI.</summary>
/// <param name="WhatTheyAre">"wife of Dagg".</param>
public sealed record Speaker(Id<Unit> Unit, Described Who, Line WhatTheyAre)
{
    internal static Speaker? Of(Reading reading, Id<Unit> about, Remark? remark) => remark is null ? null : new(remark.By, reading.Describe(remark.By), reading.Phrase(remark.By, about));
}

/// <summary>What becomes of somebody who retires: their new life, the paper's title, their letter, and what somebody says about it.</summary>
/// <param name="IsMaster">They lead a grander life.</param>
/// <param name="Memories">Those the letter tells of. None: they have nothing to tell yet.</param>
/// <param name="Jobs">It may think of any job, and names one of these that is most like it.</param>
/// <param name="Homes">The picture shows one of these.</param>
/// <param name="HowSaid">How a line can sound.</param>
public sealed record EpilogueDealt(
    Described Who, bool IsMaster, int WeeksWithUs, Seq<Line> Memories, Seq<Key<NewJob>> Jobs, Seq<Key<NewHome>> Homes, Seq<Key<Faction>> Zones, Speaker? Speaker, Seq<Key<Noise>> HowSaid, LongestFromAi Longest) : Dealt
{
    private const string Job = "job", LikeJob = "job-most-like-it", Home = "home", Zone = "zone", Pose = "pose", Title = "title", Greeting = "greeting", Life = "what-i-do-now", Memory = "memories", Farewell = "farewell";

    public override AskSwitch Switch => AskSwitch.QuestStories;
    public override bool IsKeptByAsker => true;

    public override IEnumerable<Field> Form() => [.. OfTheirLife(), .. SpokenWords.Form(SpokenWords.Remark, Speaker is not null, HowSaid, Longest)];

    private IEnumerable<Field> OfTheirLife() =>
    [
        Field.Text(Job, Longest.Job),
        Field.NameFrom(LikeJob, Jobs.Select(one => one.Name).ToSeq()),
        Field.OneOf(Home, Homes.Select(one => one.Name).ToSeq()),
        Field.OneOf(Zone, Zones.Select(one => one.Name).ToSeq()),
        Field.OneOf(Pose, Enum.GetNames<HomePose>().ToSeq()),
        Field.Text(Title, Longest.Title),
        Field.Text(Greeting, Longest.Greeting),
        Field.Text(Life, Longest.Life),
        .. Memories.Count > 0 ? [Field.Texts(Memory, Longest.Memory, Memories.Count)] : Array.Empty<Field>(),
        Field.Text(Farewell, Longest.Farewell),
    ];

    internal static EpilogueDealt About(Reading reading, Id<Unit> unit, Seq<Remembered> told, Remark? remark) => new(
        reading.Describe(unit),
        Voices.BestOf(reading, unit).IsMaster,
        reading.WeeksWithUs(unit),
        told.Select(one => one.Line).ToSeq(),
        reading.Defs<NewJob>().Select(one => one.Key).ToSeq(),
        reading.Defs<NewHome>().Select(one => one.Key).ToSeq(),
        reading.Defs<Faction>().Select(one => one.Key).ToSeq(),
        Speaker.Of(reading, unit, remark),
        SpokenWords.Ways(reading),
        reading.The<RetirementNumbers>().LongestFromAi);

    /// <summary>The life with its letter belongs together: is anything of it missing, or no such home there, all of the written one stays. The remark is taken by itself.</summary>
    internal void Take(Change change, Id<Unit> unit, Request answered)
    {
        if (Read(change.Now, unit, answered) is { } epilogue) change.Put(RetirementState.Epilogues, unit, epilogue);
        change.PutRemark(unit, Speaker, answered);
    }

    private Epilogue? Read(Reading reading, Id<Unit> unit, Request answered)
    {
        if (OfTheirLife().Any(field => answered.AnswerTo(field.Name) is null)) return null;
        string Of(string field) => answered.AnswerTo(field)![0];
        Key<NewJob> job = new(Of(LikeJob));
        Key<NewHome> home = new(Of(Home));
        Key<Faction> zone = new(Of(Zone));
        if (!reading.Def(home).Zones.Contains(zone)) return null;
        LetterFromAi letter = new(Of(Greeting), Of(Life), answered.AnswerTo(Memory) ?? [], Of(Farewell));
        return new(job, home, zone, Epilogues.PoseOf(reading, unit, job, Enum.Parse<HomePose>(Of(Pose))), Of(Title), letter) { JobInWords = Of(Job) };
    }
}

/// <summary>Somebody comes back: the paper's title, their own words, and what somebody else says.</summary>
/// <param name="Was">What they did until now.</param>
public sealed record ReturnDealt(Described Who, Said Was, int WeeksAway, Speaker? Speaker, Seq<Key<Noise>> HowSaid, LongestFromAi Longest) : Dealt
{
    private const string Title = "title";

    public override AskSwitch Switch => AskSwitch.QuestStories;
    public override bool IsKeptByAsker => true;

    public override IEnumerable<Field> Form() =>
        [Field.Text(Title, Longest.Title), .. SpokenWords.Form(SpokenWords.OwnWords, isSaid: true, HowSaid, Longest), .. SpokenWords.Form(SpokenWords.Remark, Speaker is not null, HowSaid, Longest)];

    internal static ReturnDealt About(Reading reading, Id<Unit> unit, Remark? remark)
    {
        Epilogue epilogue = reading.EpilogueOf(unit)!;
        return new(reading.Describe(unit), epilogue.JobInWords is { } own ? own : reading.NameOf(epilogue.Job), reading.Week() - reading.Unit(unit).LeftIn!.Value,
            Speaker.Of(reading, unit, remark), SpokenWords.Ways(reading), reading.The<RetirementNumbers>().LongestFromAi);
    }

    internal void Take(Change change, Id<Unit> unit, Request answered)
    {
        change.PutReturner(unit, returner => returner with
        {
            Title = answered.AnswerTo(Title) is [var title] ? title : returner.Title,
            OwnWords = SpokenWords.With(returner.OwnWords, SpokenWords.OwnWords, answered),
        });
        change.PutRemark(unit, Speaker, answered);
    }
}

/// <summary>A line of somebody in an answer: what they say and how it sounds.</summary>
internal static class SpokenWords
{
    public const string OwnWords = "own-words", Remark = "remark";
    private const string How = "-sounds";

    public static IEnumerable<Field> Form(string name, bool isSaid, Seq<Key<Noise>> howSaid, LongestFromAi longest) =>
        isSaid ? [Field.Text(name, longest.Remark), Field.OneOf(name + How, howSaid.Select(one => one.Name).ToSeq())] : [];

    public static Seq<Key<Noise>> Ways(Reading reading) => reading.Defs<Noise>().Where(noise => noise.Expresses).Select(noise => noise.Key).ToSeq();

    /// <summary>With no answer for it, as it was.</summary>
    public static Remark With(Remark remark, string name, Request answered) => answered.AnswerTo(name) is not [var says] ? remark
        : remark with { Says = says, Sounds = answered.AnswerTo(name + How) is [var sounds] ? new(sounds) : null };
}
