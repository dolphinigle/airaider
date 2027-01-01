using Misfits.Core;
using Misfits.Units;

namespace Misfits.Events;

public enum Comes
{
    /// <summary>In its own week, before everything else.</summary>
    Must,
    /// <summary>What it tells of has happened; it waits for its turn.</summary>
    Queued,
    /// <summary>In a week in which nothing else does.</summary>
    Random,
}

public enum Side { Good, Bad }

/// <summary>What the newspaper brings in a week: what has to be so for it, what it does, and its stories.</summary>
/// <param name="Stories">A picture belongs to each by its number here, the first is 1: none ever leaves the list.</param>
public sealed record Event(Key<Event> Key, Comes Comes, Star Star, Seq<Story> Stories) : IRow<Event>
{
    /// <summary>None: neither; the fact behind it decides.</summary>
    public Side? Side { get; init; }
    /// <summary>The fact that puts it into the queue. None: it is random, or its own system says when.</summary>
    public Seq<Condition> After { get; init; } = [];
    /// <summary>Asked when it is to be shown.</summary>
    public Seq<Condition> When { get; init; } = [];
    public Actors Cast { get; init; } = new();
    /// <summary>It is a family's: found by who marries or has the child, not by conditions.</summary>
    public OfFamily? Family { get; init; }
    public Seq<Outcome> Does { get; init; } = [];
    /// <summary>In hundredths. Only what would come too often has less than all.</summary>
    public int Weight { get; init; } = 100;
    /// <summary>In these parts the player's own character, and whom they love, are never cast.</summary>
    public Seq<StoryPart> Romantic { get; init; } = [];
    /// <summary>What somebody says of it under the front of the newspaper.</summary>
    public FrontRemark? Remark { get; init; }
}

/// <param name="Moment">Anybody here says it who isn't in the story.</param>
public sealed record FrontRemark(Key<Moment> Moment)
{
    /// <summary>It happened to one of them, who says so, if they are here and can.</summary>
    public OwnWords? Own { get; init; }
}

public sealed record OwnWords(StoryPart Who, Key<Moment> Moment);

/// <summary>The parts of a story: A, B, and C, the child.</summary>
public enum StoryPart { A, B, C }

public enum Played
{
    Merc,
    Thrall,
    Captive,
    /// <summary>A merc or a thrall.</summary>
    Either,
    /// <summary>Somebody who has left for good, and lives in a home of their own.</summary>
    Retired,
}

/// <summary>Who plays in it. None: the whole company. Somebody may be cast whom no story names: it is asked that they are there, or they get something.</summary>
public sealed record Actors
{
    public Played? A { get; init; }
    public Played? B { get; init; }
}

/// <summary>Expecting: of two of one sex it is the ritual in the pregnancy's place.</summary>
public enum FamilyStep { Wedding, Expecting, Birth, Birthday, Return, OwnBirth }

/// <summary>Which step of a family it tells. Which of its stories may come, their peoples decide: <see cref="Fits"/>.</summary>
public sealed record OfFamily(FamilyStep Step)
{
    /// <summary>Of the child. None: the story fits both, or there is no child.</summary>
    public Gender? IsA { get; init; }
}

/// <summary>
/// The peoples a family's story is written for. Of a wedding the two are A and B, either way round. Of a child A is the father and B the mother, or the
/// two are of one sex, either way round; of the player's own child B is the other parent. None: nothing is said of them, and they aren't shown.
/// </summary>
public sealed record Fits
{
    public Key<People>? A { get; init; }
    public Key<People>? B { get; init; }
    public Key<People>? Child { get; init; }
}

/// <summary>Who is seen in the picture where nobody is named.</summary>
public enum Crowd { Men, Women, Both }

/// <summary>One telling of an event or of small news. Its words lie in big/, by the row and the number.</summary>
public sealed record Story
{
    public Gender? A { get; init; }
    public Gender? B { get; init; }
    public Gender? C { get; init; }
    /// <summary>None: somebody is named, or nobody at all is seen.</summary>
    public Crowd? Crowd { get; init; }
    public Poses Poses { get; init; } = new();
    /// <summary>Who comes with this telling, as its picture shows them: one for each recruit and captive that the event brings, in their order. None: either.</summary>
    public Seq<Gender> Brings { get; init; } = [];
    /// <summary>Why it never comes again.</summary>
    public string? Off { get; init; }
    /// <summary>Only of a family's.</summary>
    public Fits? Fits { get; init; }
    /// <summary>It is romantic, so it is never told of the player's own character.</summary>
    public bool NotForAvatar { get; init; }
    /// <summary>Told of the player's own character alone, in place of one that isn't for them.</summary>
    public bool OnlyForAvatar { get; init; }
}

public enum Pose { Talk, Work, Surprised, Idle, Celebrate, Walk, Rest, Angry, Sad, Attack, Leisure }

/// <summary>How they stand beside the text.</summary>
public sealed record Poses
{
    /// <summary>Of everybody, where nobody is named.</summary>
    public Pose? All { get; init; }
    public Pose? A { get; init; }
    public Pose? B { get; init; }
    public Pose? C { get; init; }
}
