using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>A point of the map, which is 1,600 wide and 900 high.</summary>
public sealed record MapPoint(int X, int Y);

/// <summary>What the sky does. It is only seen and heard.</summary>
[Words("name")]
public sealed record Weather(Key<Weather> Key) : IRow<Weather>
{
    /// <summary>It is heard, by its key in the sound table.</summary>
    public string? Heard { get; init; }
}

/// <summary>One of the nine countries, each of a faction. It has the key of the faction, and of its people when they are the enemy.</summary>
/// <param name="Colour">On the map.</param>
/// <param name="Label">Where its name stands.</param>
/// <param name="Outline">As a path of the map's points.</param>
[Words("name")]
public sealed record Country(Key<Country> Key, string Colour, MapPoint Label, string Outline) : IRow<Country>;

/// <summary>Forest, Desert: how the land round a fort is, and what it does to it.</summary>
/// <param name="Weathers">What may come in each season beside clear weather.</param>
[Words("name")]
public sealed record LandKind(Key<LandKind> Key, ImmutableSortedDictionary<Key<Season>, Seq<Key<Weather>>> Weathers) : IRow<LandKind>
{
    /// <summary>For a fort that stands there.</summary>
    public Seq<BonusRow> Bonuses { get; init; } = [];
}

/// <summary>A land of a country, big enough for a fort.</summary>
[Words("name")]
public sealed record Land(Key<Land> Key, Key<Country> Country, Key<LandKind> Kind, string Outline) : IRow<Land>
{
    /// <summary>No fort can stand in it.</summary>
    public bool IsCity { get; init; }
}

/// <summary>Ruins, Caves, a Settlement: what a place is.</summary>
/// <param name="Weathers">One of them, all as often.</param>
/// <param name="Arriving">When somebody says something about it as they get there.</param>
[Words("name")]
public sealed record PlaceKind(Key<PlaceKind> Key, Seq<Key<Weather>> Weathers, Key<Moment> Arriving) : IRow<PlaceKind>;

/// <summary>Where a quest leads. Each has one enemy, and each enemy ten places. What its rooms and curios are called stands with the big words (PlaceWords).</summary>
/// <param name="Point">On the map.</param>
/// <param name="Picture">The name its pictures begin with: rooms "q001-r1", curios "q001-c1-4-1".</param>
/// <param name="From">The level of the world from which quests lead there (D-1103 points 4776, 4780). Its enemy turns up from the lowest of its ten places.</param>
/// <param name="Rooms">Twelve: ten for a fight or a curio, two for a fight or the boss.</param>
/// <param name="Curios">Thirteen, one or two for each thing a curio can hold.</param>
[Words("name", "short", "about")]
public sealed record Place(Key<Place> Key, Key<EnemyKind> Enemy, Key<PlaceKind> Kind, Key<Country> Country, MapPoint Point, string Outline, string Picture, int From, PlaceSounds Sounds, Seq<Room> Rooms, Seq<Curio> Curios) : IRow<Place>
{
    /// <summary>None: in its country, but in no land.</summary>
    public Key<Land>? Land { get; init; }
    /// <summary>It is drawn big on the map.</summary>
    public bool IsLandmark { get; init; }

    /// <summary>By its key, or by the one it has with somebody of the other sex.</summary>
    public Curio? CurioCalled(string key) => Curios.FirstOrDefault(curio => curio.Key == key || curio.Other == key);
}

/// <summary>By their keys in the sound table: what runs on, what comes now and then, what is heard far away.</summary>
public sealed record PlaceSounds(Seq<string> Air, Seq<string> Life)
{
    public Seq<string> Far { get; init; } = [];
}
