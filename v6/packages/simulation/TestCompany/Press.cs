using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Records;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.TestCompany;

/// <summary>For whoever looks at a newspaper: a front with the event they want to see.</summary>
public static class Press
{
    /// <summary>This week's events are these, and they have done what they do. Of each somebody who was at home says something.</summary>
    /// <param name="front">An event's row, and which of its stories. None: a large engraving in their place.</param>
    public static void Prints(this TestGame game, params (Key<Event> Row, int Number)[] front) => game.Do(change =>
    {
        int week = change.Now.Week();
        foreach (NewsStory story in change.Now.StoriesOf(week)) change.Drop(EventState.Told, story.Id);
        Id<Unit>[] spoke = [.. change.Now.Mercs()];
        foreach ((Key<Event> key, int number) in front)
        {
            Event row = change.Now.Def(key);
            Story story = row.Stories[number - 1];
            Id<Unit>? a = Fits(change.Now, story.A, not: null);
            Newspaper.Tell(change, new(row, number, a, Fits(change.Now, story.B, a)), of: null);
        }
        Dice dice = change.Dice("the front's comments", week);
        Key<Moment> moment = change.Now.Defs<Comment>()[0].Moment;
        change.Put(RecordState.Papers, week, change.Now.PaperOf(week)! with
        {
            Middle = front.Length > 0 ? [] : [change.Now.Defs<Engraving>().First(row => row.Kind == EngravingKind.Large).Key],
            OnTheFront = change.Now.StoriesOf(week).Select((story, i) => new FrontComment(story.Id, change.Now.Say(dice, spoke[i + 3], moment))).ToSeq(),
        });
    });

    /// <summary>This week's paper is full of small news about those who are here; of the first two somebody says something.</summary>
    /// <param name="all">A row, and which of its stories.</param>
    public static void PrintsSmall(this TestGame game, params (Key<News> Row, int Number)[] all) => game.Do(change =>
    {
        int week = change.Now.Week();
        Dice dice = change.Dice("the small news' comments", week);
        Key<Moment> moment = change.Now.Defs<Comment>()[0].Moment;
        Id<Unit>[] spoke = [.. change.Now.Mercs().Reverse()];
        Seq<SmallNews> news = all.Select((one, i) =>
        {
            Story story = change.Now.Def(one.Row).Stories[one.Number - 1];
            Id<Unit>? a = Fits(change.Now, story.A, not: null);
            return new SmallNews(one.Row, one.Number) { A = a, B = Fits(change.Now, story.B, a), Comment = i < 2 ? change.Now.Say(dice, spoke[i], moment) : null };
        }).OrderByDescending(one => change.Now.Def(one.News).Star).ToSeq();
        change.Put(RecordState.Papers, week, change.Now.PaperOf(week)! with { News = news });
    });

    private static Id<Unit>? Fits(Reading reading, Gender? gender, Id<Unit>? not) => gender is { } wanted ? reading.Mercs().First(merc => merc != not && reading.Unit(merc).Gender == wanted) : null;
}
