using Misfits.Core;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>Which stories can be told of whom: for the week's events and for the small news alike.</summary>
public static class Stories
{
    /// <returns>Their numbers, the first is 1.</returns>
    public static IEnumerable<int> StoriesFor(this Reading reading, Seq<Story> stories, Id<Unit>? a, Id<Unit>? b)
    {
        bool isYou = a is { } unit && reading.Avatar() == unit;
        return from story in stories.Index()
               where story.Item.Off is null && (isYou ? !story.Item.NotForAvatar : !story.Item.OnlyForAvatar) && IsSeenAs(story.Item.A, a) && IsSeenAs(story.Item.B, b)
               select story.Index + 1;

        bool IsSeenAs(Gender? told, Id<Unit>? who) => told is null || who is { } seen && reading.Unit(seen).Gender == told;
    }

    /// <summary>The player alone says whom their own person loves: neither of the two plays in a romance that came by itself.</summary>
    public static bool IsYoursToLove(this Reading reading, Id<Unit>? who) =>
        who is { } unit && reading.Avatar() is { } you && (unit == you || unit == reading.Courtship().LoveInterest || reading.PairAt(you, unit).IsCouple);
}
