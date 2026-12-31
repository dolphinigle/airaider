using Misfits.Core;
using Misfits.Units;

namespace Misfits.Quests;

public enum Cover { Outdoors, HalfCovered, Indoors }

/// <summary>A room of a place, which a quest enters once.</summary>
/// <param name="Key">Within its place: "r1". Its picture and its words have it too.</param>
/// <param name="Heard">By the keys in the sound table.</param>
public sealed record Room(string Key, Cover Cover, Seq<string> Heard)
{
    /// <summary>A fight or the boss; else a fight or a curio.</summary>
    public bool IsForBoss { get; init; }
    /// <summary>How steps sound there. None: they aren't heard.</summary>
    public string? Step { get; init; }
}

public enum CurioIs { Thing, Person, Animal }

/// <summary>What a curio holds: something to take home, or what happens to the squad.</summary>
public enum Holds
{
    Gold,
    Goods,
    Relic,
    Item,
    Chest,
    Recruit,
    Captive,
    /// <summary>Whoever passes heals the squad.</summary>
    Healing,
    /// <summary>Whoever passes makes the next fight easier.</summary>
    Strength,
    /// <summary>Whoever fails has everybody hurt.</summary>
    Hurt,
    /// <summary>Whoever fails makes the next fight harder.</summary>
    Weakness,
    /// <summary>Whoever fails is wounded.</summary>
    Wound,
    /// <summary>Whoever fails ends the quest.</summary>
    Gate,
}

/// <summary>What somebody does at a curio, as they are drawn.</summary>
public enum CurioPose { Work, Reach, Attack, Talk, Angry, Walk }

/// <summary>Something, somebody or some animal in a room that one of the squad tries their skill at.</summary>
/// <param name="Key">Within its place, by its picture: "c1-4-1".</param>
/// <param name="Holds">One of them, all as often. Nearly always there is only one.</param>
/// <param name="Rooms">In which of the place's rooms it can stand.</param>
/// <param name="Skills">Two or three ways to go about it.</param>
public sealed record Curio(string Key, CurioIs Is, Seq<Holds> Holds, Seq<string> Rooms, Seq<CurioSkill> Skills, CurioSounds Sounds)
{
    /// <summary>Of a person, or of a thing with somebody in it.</summary>
    public CurioVoice? Voice { get; init; }
    /// <summary>The same curio with somebody of the other sex, who has a picture and words of their own.</summary>
    public string? Other { get; init; }
}

public sealed record CurioSkill(Key<Skill> Skill, CurioPose Pose)
{
    /// <summary>The whole squad rests after it.</summary>
    public bool ThenAllRest { get; init; }
    /// <summary>What is heard while they do it, and when it is done.</summary>
    public string? Work { get; init; }
    public Loudness Loud { get; init; }
    public string? Done { get; init; }
}

/// <param name="Struck">When it is hit, by what it is made of.</param>
public sealed record CurioSounds(string Struck)
{
    public string? Waits { get; init; }
    public string? After { get; init; }
    public string? Cry { get; init; }
}

/// <summary>Who is met at curios speaks without words, in one of six manners. Whoever stands in their place has the same, as man or woman.</summary>
public sealed record CurioVoice(Manner Manner, Gender Gender);

/// <summary>How many clips there are of a manner and gender.</summary>
/// <param name="Glad">When it goes well, and they join, give or help.</param>
/// <param name="Calmed">When it goes well, and they were a danger.</param>
/// <param name="Grumble">When it goes well, and they are our captive; or when it goes badly.</param>
public sealed record CurioClips(Key<CurioClips> Key, Manner Manner, Gender Gender, int Glad, int Calmed, int Grumble) : IRow<CurioClips>;

public enum Manner { Gruff, Sly, Haughty, Gentle, Frightened, Jolly }
