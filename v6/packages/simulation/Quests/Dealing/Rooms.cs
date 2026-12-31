using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Quests;

/// <summary>The rooms of a quest, each used once while there are others.</summary>
internal interface IRooms
{
    /// <summary>None: there is no free room in which this can stand.</summary>
    RoomAt? ForCurio(Curio curio);
    bool HasRoomFor(Curio curio);
    RoomAt ForFight();
    RoomAt ForBoss();
}

internal sealed class RoomsOfPlace(Place place, Dice dice) : IRooms
{
    private readonly List<Room> _free = [.. place.Rooms];

    public bool HasRoomFor(Curio curio) => _free.Any(room => curio.Rooms.Contains(room.Key));

    public RoomAt? ForCurio(Curio curio) => Take(room => curio.Rooms.Contains(room.Key));

    public RoomAt ForFight() => Take(room => !room.IsForBoss)!;

    public RoomAt ForBoss() => Take(room => room.IsForBoss)!;

    private RoomAt? Take(Func<Room, bool> fits)
    {
        Room[] free = [.. _free.Where(fits)];
        if (free.Length == 0) return null;
        Room room = dice.Pick(free);
        _free.Remove(room);
        return new(room.Key, null);
    }
}

/// <summary>Our own buildings. Whoever comes brings their things with them, so each can stand anywhere.</summary>
internal sealed class RoomsAtHome(Reading reading, Dice dice) : IRooms
{
    private readonly Queue<Key<BuildingKind>> _order = new(dice.Shuffle(reading.Buildings().Select(building => building.Kind)));

    public bool HasRoomFor(Curio curio) => true;

    public RoomAt? ForCurio(Curio curio) => Next();

    public RoomAt ForFight() => Next();

    public RoomAt ForBoss() => Next();

    private RoomAt Next()
    {
        Key<BuildingKind> next = _order.Dequeue();
        _order.Enqueue(next);
        return new(null, next);
    }
}
