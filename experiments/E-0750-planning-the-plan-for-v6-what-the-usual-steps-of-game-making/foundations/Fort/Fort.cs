using Misfits.Core;
namespace Misfits.Fort;

public sealed record BuildingDef(string Skill, int Places, Key<GoodDef> Makes);
public sealed record GoodDef;
public sealed record Room(Id<Room> Id, Key<BuildingDef> Building, int Tier);
public sealed record AllRooms : Whom;
public sealed record Demolish(Id<Room> Room) : Command;

public sealed class FortModule(IReadOnlyDictionary<Key<BuildingDef>, BuildingDef> buildings) : Module
{
    internal static readonly TablePen<Id<Room>, Room> Pen = new("rooms", 1);
    public static readonly Table<Id<Room>, Room> Rooms = Pen.Table;
    public override void Add(Registry to)
    {
        to.Part(Rooms); to.Table(buildings);
        to.Command<Demolish>((r, c) => r.Row(Rooms, c.Room) is null ? new(Line.Of("fort.no-room")) : null, (x, c) => x.Drop(Pen, c.Room));
    }
    public static void Build(Change x, Room room) => x.Put(Pen, room.Id, room);
}
