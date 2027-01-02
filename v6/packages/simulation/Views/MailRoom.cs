using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Fort;
using Misfits.Records;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>The Mail Room: everybody who retired, as a letter (docs/design/mail-room.md).</summary>
/// <param name="Name">Of the building, as large as it is now.</param>
/// <param name="Letters">Whoever left last comes first.</param>
/// <param name="Most">So many it keeps track of.</param>
/// <param name="Comes">Who was called back, and is there next week.</param>
/// <param name="Mood">So many weeks whoever comes back misses it.</param>
public sealed record MailRoomView(Line Name, Seq<LetterView> Letters, int Most, LetterView? Comes, int Mood);

/// <param name="Weeks">So long ago they left.</param>
/// <param name="Comes">They were called back, and are there next week.</param>
/// <param name="Rehires">Calls them back, or with <paramref name="Comes"/> has them stay where they are.</param>
/// <param name="WhyNot">Why it can't be done now.</param>
/// <param name="Cuts">Forgets them for good. None: not while they are on their way.</param>
public sealed record LetterView(PersonView Who, NewLifeView Life, int Weeks, bool Comes, Command Rehires, Line? WhyNot, Command? Cuts);

/// <summary>What became of somebody. What the letter says lies on the disk: who shows it looks it up (RetirementWords).</summary>
/// <param name="Picture">Their new home, with nobody in it: "homes/farm".</param>
/// <param name="Who">As they stand in it.</param>
/// <param name="Job">In the AI's words, or one of ours.</param>
/// <param name="Title">What the paper said as they left.</param>
public sealed record NewLifeView(string Picture, CastView Who, Said Job, Line Home, Line Zone, Said Title);

/// <summary>Who retired or is back, on the front of that week's paper. It takes the event's place.</summary>
/// <param name="Title">Of the story.</param>
/// <param name="Below">One line of facts.</param>
/// <param name="IsBack">They step out of the picture again. Otherwise their letter lies there.</param>
/// <param name="Mood">So many weeks they will miss it. None: they left.</param>
/// <param name="OwnWords">Of whoever is back.</param>
/// <param name="Says">Of somebody who stayed. None: nobody here got on with them.</param>
public sealed record RetirementStory(Star Star, NewLifeView Life, Said Title, Line Below, bool IsBack, int? Mood, RemarkView? OwnWords, RemarkView? Says);

public static class MailRoomShown
{
    private static readonly Key<Needs.MoodKind> Missing = new("came-back-from-retirement");
    private static readonly Key<BuildingKind> Building = new("mail-room");
    private static readonly Derived<TheGame, MailRoomView> Room = new("the letters of the retired", (reading, _) =>
    {
        Seq<LetterView> letters = reading.Retired().Select(unit => Letter(reading, unit)).ToSeq();
        return new(reading.BuildingName(Building), letters, reading.MostRetired(), letters.FirstOrDefault(letter => letter.Comes), MoodWeeks(reading));
    });

    public static MailRoomView MailRoomView(this Reading reading) => reading.Get(Room);

    /// <summary>What it is made of, each a small part: a page does a few of them in a frame, and then has the view at once.</summary>
    public static IEnumerable<Action> MailRoomAhead(this Reading reading) => reading.Retired().Select(unit => (Action)(() => reading.PersonView(unit)));

    /// <summary>What became of them. None: they never retired, or are to retire only at the end of the week.</summary>
    public static NewLifeView? NewLifeOf(this Reading reading, Id<Unit> unit) =>
        reading.EpilogueOf(unit) is { } epilogue && reading.Unit(unit) is not { Standing: Standing.Merc, BackSince: null } ? Life(reading, unit, epilogue) : null;

    /// <summary>On the front of that week's paper: whoever left, then whoever is back.</summary>
    internal static Seq<RetirementStory> RetirementIn(this Reading reading, int week)
    {
        RetirementNews news = reading.NewsOfRetirement(week);
        List<RetirementStory> stories = [];
        Star star = reading.The<RecordNumbers>().RetirementStar;
        if (news.Leaver is { } left)
        {
            NewLifeView life = Life(reading, left.Unit, reading.EpilogueOf(left.Unit)!);
            Line below = Line.Of("mail-room/left", ("weeks", Amount.Of(week - CameIn(reading, left.Unit, week))), ("who", new Somebody(left.Unit)), ("zone", life.Zone));
            stories.Add(new(star, life, life.Title, below, IsBack: false, Mood: null, OwnWords: null, Said(left.Remark)));
        }
        if (news.Returner is { } back)
        {
            NewLifeView life = Life(reading, back.Unit, reading.EpilogueOf(back.Unit)!);
            int away = week - LeftBefore(reading, back.Unit, week);
            Line below = Line.Of(away == 1 ? "mail-room/is-back-soon" : "mail-room/is-back", ("weeks", Amount.Of(away)), ("who", new Somebody(back.Unit)));
            stories.Add(new(star, life with { Who = life.Who with { Pose = Pose.Walk } }, back.Title, below, IsBack: true, MoodWeeks(reading), Said(back.OwnWords), Said(back.Remark)));
        }
        return stories.ToSeq();

        RemarkView? Said(Remark? remark) => remark is null ? null : reading.RemarkView(remark);
    }

    private static LetterView Letter(Reading reading, Id<Unit> unit)
    {
        bool comes = reading.WhoComesBack() == unit;
        Command rehires = comes ? new CallOff(unit) : new Rehire(unit);
        return new(reading.PersonView(unit), Life(reading, unit, reading.EpilogueOf(unit)!), reading.Week() - reading.Unit(unit).LeftIn!.Value, comes, rehires, reading.Refuse(rehires)?.Why, comes ? null : new CutContact(unit));
    }

    private static NewLifeView Life(Reading reading, Id<Unit> unit, Epilogue epilogue) => new(
        $"homes/{epilogue.Home}",
        reading.InCast(unit, Posed(epilogue.Pose)),
        epilogue.JobInWords is { } job ? new Word(job) : new Phrase(reading.NameOf(epilogue.Job)),
        reading.NameOf(epilogue.Home),
        reading.NameOf(reading.Def(epilogue.Zone).Country),
        epilogue.Title);

    private static int MoodWeeks(Reading reading) => reading.Def(Missing).Weeks;

    private static Pose Posed(HomePose pose) => pose switch
    {
        HomePose.Work => Pose.Work,
        HomePose.Leisure => Pose.Leisure,
        HomePose.Rest => Pose.Rest,
        HomePose.Talk => Pose.Talk,
        HomePose.Walk => Pose.Walk,
        HomePose.Celebrate => Pose.Celebrate,
        HomePose.Idle => Pose.Idle,
        HomePose.Angry => Pose.Angry,
        HomePose.Attack => Pose.Attack,
        _ => throw new ArgumentOutOfRangeException(nameof(pose)),
    };

    /// <summary>Who came back and left again: since they came back. The papers know it, for the person only knows the last time.</summary>
    private static int CameIn(Reading reading, Id<Unit> unit, int paper) =>
        PaperBefore(reading, paper, news => news.Returner?.Unit == unit) ?? reading.Unit(unit).Joined ?? paper;

    private static int LeftBefore(Reading reading, Id<Unit> unit, int paper) => PaperBefore(reading, paper, news => news.Leaver?.Unit == unit) ?? paper;

    private static int? PaperBefore(Reading reading, int paper, Func<RetirementNews, bool> tells)
    {
        for (int week = paper - 1; week > 0; week--)
            if (tells(reading.NewsOfRetirement(week))) return week;
        return null;
    }
}
