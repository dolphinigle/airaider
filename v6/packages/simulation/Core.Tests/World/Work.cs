namespace Misfits.Core.Tests.World;

internal sealed record Job(Id<Unit> Unit, Id<Room> Room);

internal sealed record GiveJob(Id<Unit> Unit, Id<Room> Room) : Command;

internal sealed record Made(Id<Room> Room, string Good, long HowMuch) : Fact;

internal sealed record RoomView(Id<Room> Room, Seq<string> Workers, long Output);

/// <summary>Hears of units leaving, forbids what it needs, and counts what the Garden above it adds without knowing the Garden.</summary>
internal sealed class WorkModule : Module
{
    private static readonly TablePen<Id<Unit>, Job> Pen = new("jobs", 1);
    private static readonly Pen<Extra> ExtraPen = new("extra-output", 1, new(0));
    public static readonly Table<Id<Unit>, Job> Jobs = Pen.Table;
    private static readonly Index<Id<Room>, Job> ByRoom = new("jobs by room", reading => reading.Of(Jobs).Values, job => job.Room);

    public static readonly Derived<Id<Room>, RoomView> View = new("room", (reading, id) =>
    {
        Room room = reading.Row(FortModule.Rooms, id)!;
        string skill = reading.Def(room.Building).Skill;
        Seq<Unit> workers = reading.At(ByRoom, id).Select(job => reading.Row(UnitsModule.Units, job.Unit)!).ToSeq();
        long output = workers.Sum(unit => (long)unit.Skills.GetValueOrDefault(skill)) * room.Tier;
        return new(id, workers.Select(unit => unit.Name).ToSeq(), output == 0 ? 0 : output + reading.Of(ExtraPen.Part).Each);
    });

    /// <summary>Without dice, so the player may see it beforehand.</summary>
    public static readonly Step RoomsWork = new("rooms work", change =>
    {
        foreach (Id<Room> room in change.Now.Of(FortModule.Rooms).Keys)
            if (change.Now.Get(View, room) is { Output: > 0 } view)
                change.Tell(new Made(room, change.Now.Def(change.Now.Row(FortModule.Rooms, room)!.Building).Makes, view.Output));
    });

    public static void SetExtra(Change change, int each) => change.Set(ExtraPen, new(each));

    public override void Add(Registry to)
    {
        to.Part(Jobs);
        to.Part(ExtraPen.Part);
        to.Fact<Made>();
        to.Command<GiveJob>(CanWork, (change, give) => change.Put(Pen, give.Unit, new(give.Unit, give.Room)));
        to.Offer<Id<Unit>>((reading, unit) => reading.Of(FortModule.Rooms).Keys.Select(room => new GiveJob(unit, room)));
        to.Hear<UnitLeft>((change, left) => change.Drop(Pen, left.Unit));
        to.Forbid<Demolish>((reading, demolish) => reading.At(ByRoom, demolish.Room).Count > 0 ? Refusal.Because("work.still-used") : null);
    }

    private static Refusal? CanWork(Reading reading, GiveJob give)
    {
        if (reading.Row(UnitsModule.Units, give.Unit) is not { } unit || reading.Row(FortModule.Rooms, give.Room) is not { } room) return Refusal.Because("work.gone");
        BuildingDef building = reading.Def(room.Building);
        if (!unit.Skills.ContainsKey(building.Skill)) return Refusal.Because("work.no-skill", ("skill", building.Skill));
        return reading.At(ByRoom, give.Room).Count >= building.Seats ? Refusal.Because("work.full") : null;
    }

    private sealed record Extra(int Each);
}
