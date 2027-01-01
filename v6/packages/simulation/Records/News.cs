using Misfits.Core;
using Misfits.Events;

namespace Misfits.Records;

/// <summary>How often one kind of small news is told in a company.</summary>
public enum Tells
{
    Always,
    /// <summary>Of each row once: the first time we beat each enemy.</summary>
    OnceEach,
    /// <summary>Of all its rows one, once: the first wound of all.</summary>
    OnceInAll,
}

/// <summary>
/// What small news is about: a building stands, somebody joins. All the stories of a kind that fit are seen before one comes twice. Where one fact fits
/// several kinds, one that is told once goes before one that is always told, and then the one with more stars.
/// </summary>
public sealed record NewsKind(Key<NewsKind> Key) : IRow<NewsKind>
{
    public Tells Tells { get; init; }
}

/// <summary>A line on the left of the newspaper, with a picture and a story behind it. It does nothing.</summary>
/// <param name="After">The fact it tells of. Somebody unnamed in it is anybody.</param>
public sealed record News(Key<News> Key, Key<NewsKind> Kind, Star Star, Seq<Condition> After, Seq<Story> Stories) : IRow<News>
{
    public Actors Cast { get; init; } = new();
    /// <summary>In these parts the player's own character is not shown, but where they are this couple.</summary>
    public Seq<StoryPart> Romantic { get; init; } = [];
}
