using Misfits.Core;

namespace Misfits.Events;

/// <summary>Something an event did that isn't over yet.</summary>
/// <param name="Weeks">So long it goes on, with this one.</param>
public sealed record StillOn(NewsStory Story, Deed Deed, int Weeks);

public static class LastingDeeds
{
    /// <summary>What was going on in such a week, the newest first.</summary>
    public static Seq<StillOn> StillOn(this Reading reading, int week) => (
        from story in reading.Of(EventState.Told.Table).Values
        where story.Week <= week
        from deed in story.Did
        let left = story.Week + (deed.Weeks ?? 0) - week
        where left > 0
        orderby story.Week descending
        select new StillOn(story, deed, left)).ToSeq();
}
