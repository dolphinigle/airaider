using Misfits.Asks;
using Misfits.Core;
using Misfits.Events;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>An event on the front of a newspaper.</summary>
public sealed record ToldOnTheFront(Id<NewsStory> Story) : Whom;

/// <summary>Somebody who plays in it, under the name its written text has for them.</summary>
public sealed record PlayerTold(StoryPart Part, Described Who);

/// <summary>Who says something of it.</summary>
/// <param name="Moment">What they have a written line for.</param>
public sealed record StorySpeaker(Described Who, Key<Moment> Moment);

/// <summary>One event in words that fit its people, with what somebody says of it (D-1103 points 1484, 1889).</summary>
/// <param name="Number">Of its written telling, which the AI gets as a sample. The first is 1.</param>
/// <param name="Did">What came of it. The AI changes nothing of that.</param>
/// <param name="With">What else its text names.</param>
/// <param name="HowSaid">How a line can sound.</param>
public sealed record StoryDealt(Key<Event> Event, int Number, Seq<PlayerTold> People, string? Child, Seq<Line> Did, Seq<Slot> With, StorySpeaker? Speaker, Seq<Key<Noise>> HowSaid, int LongestTitle, int LongestText, int LongestComment) : Dealt
{
    private const string Title = "title", Text = "text", Comment = "comment";

    public override AskSwitch Switch => AskSwitch.QuestStories;
    public override bool IsKeptByAsker => true;

    public override IEnumerable<Field> Form() =>
        [Field.Text(Title, LongestTitle), Field.Text(Text, LongestText), .. Speaker is null ? [] : SpokenWords.Form(Comment, Speaker.Who, LongestComment, HowSaid)];

    internal static StoryDealt About(Reading reading, NewsStory story, Remark? remark)
    {
        RecordNumbers numbers = reading.The<RecordNumbers>();
        return new(
            story.Event, story.Story,
            [.. Told(StoryPart.A, story.A), .. Told(StoryPart.B, story.B)],
            story.C is { } child ? reading.GivenNameOf(child) : null,
            story.Did.Select(deed => deed.Says).ToSeq(), story.With,
            remark is null ? null : new(reading.Describe(remark.By), remark.Moment),
            SpokenWords.Ways(reading), numbers.LongestTitle, numbers.LongestStory, numbers.LongestComment);

        IEnumerable<PlayerTold> Told(StoryPart part, Id<Unit>? who) => who is { } unit ? [new(part, reading.Describe(unit))] : [];
    }

    /// <summary>A title without its text, or the other way round, would be two stories in one: then the written one stays.</summary>
    internal static void Take(Change change, Id<NewsStory> id, Request answered)
    {
        NewsStory story = change.Now.NewsStory(id)!;
        if ((answered.AnswerTo(Title), answered.AnswerTo(Text)) is ([var title], [var text])) change.TellInWords(id, new(title, text));
        Paper paper = change.Now.PaperOf(story.Week)!;
        change.Put(RecordState.Papers, story.Week, paper with
        {
            OnTheFront = paper.OnTheFront.Select(one => one.Of == id ? one with { Says = SpokenWords.With(one.Says, Comment, answered) } : one).ToSeq(),
        });
    }
}

/// <summary>Each event by itself, since each is a story of its own; there is seldom more than one.</summary>
internal static class StoryFromAi
{
    public static void Add(Registry to)
    {
        to.Whom<ToldOnTheFront>();
        to.Says<StoryDealt>();
        to.Hear<Answered>((change, answered) =>
        {
            if (change.Now.RequestOf(answered.Request) is not { Subject: ToldOnTheFront { Story: var story }, Dealt: StoryDealt } request) return;
            StoryDealt.Take(change, story, request);
            change.CloseRequest(request.Id);
        });
    }

    /// <summary>Once the paper is printed: then it stands who speaks.</summary>
    public static void Ask(Change change, int week)
    {
        Paper paper = change.Now.PaperOf(week)!;
        foreach (NewsStory story in change.Now.StoriesOf(week))
            change.Ask(new ToldOnTheFront(story.Id), StoryDealt.About(change.Now, story, paper.OnTheFront.FirstOrDefault(one => one.Of == story.Id)?.Says), standIn: []);
    }
}
