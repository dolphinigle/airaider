namespace Misfits.Core.Tests.World;

internal sealed record BuildingDef(Key<BuildingDef> Key, string Skill, int Seats, string Makes) : IRow<BuildingDef>;

internal sealed record Room(Id<Room> Id, Key<BuildingDef> Building, int Tier);

internal sealed record Gold(int Pieces);

internal sealed record Build(Key<BuildingDef> Building) : Command;
internal sealed record Demolish(Id<Room> Room) : Command;
internal sealed record EarnGold(int Pieces) : Command;
/// <summary>Gets the gold that is missing, then builds: two commands in one.</summary>
internal sealed record EarnAndBuild(Key<BuildingDef> Building, int Pieces) : Command;

internal sealed class FortModule : Module
{
    public const int Price = 10;
    private static readonly TablePen<Id<Room>, Room> Pen = new("rooms", 1);
    private static readonly Pen<Gold> GoldPen = new("gold", 1, new(0));
    public static readonly Table<Id<Room>, Room> Rooms = Pen.Table;
    public static readonly Part<Gold> Gold = GoldPen.Part;

    public override void Add(Registry to)
    {
        to.Part(Rooms);
        to.Part(Gold);
        to.Content<BuildingDef>("fort/buildings");
        to.Called(reading => reading.Of(Rooms).Keys, (reading, room) => reading.Row(Rooms, room) is { } here ? reading.NameOf(here.Building) : "a room that is gone");
        to.Command<EarnGold>(
            (_, earn) => earn.Pieces <= 0 ? Refusal.Because("fort/nothing-to-earn") : null,
            (change, earn) => Earn(change, earn.Pieces));
        to.Command<Build>((reading, _) => reading.Of(Gold).Pieces < Price ? Refusal.Because("fort/too-poor") : null, (change, build) =>
        {
            Id<Room> id = change.NewId<Room>();
            change.Set(GoldPen, new(change.Now.Of(Gold).Pieces - Price));
            change.Put(Pen, id, new(id, build.Building, 1));
        });
        to.Together<EarnAndBuild>((_, both) => [new EarnGold(both.Pieces), new Build(both.Building)]);
        to.Command<Demolish>(
            (reading, demolish) => reading.Row(Rooms, demolish.Room) is null ? Refusal.Because("fort/no-room") : null,
            (change, demolish) => change.Drop(Pen, demolish.Room));
    }

    public static void Earn(Change change, int pieces) => change.Set(GoldPen, new(change.Now.Of(Gold).Pieces + pieces));
}
