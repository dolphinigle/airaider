using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
namespace Misfits.Work;

public sealed record Job(Id<Unit> Unit, Id<Room> Room);
public sealed record Duty(string Why);
public sealed record GiveJob(Id<Unit> Unit, Id<Room> Room) : Command;
public sealed record Made(Id<Room> Room, Key<GoodDef> Good, Amount HowMuch) : Fact;
/// <summary>All a screen needs to draw one room.</summary>
public sealed record RoomView(Id<Room> Room, Key<BuildingDef> Building, Seq<string> Workers, int Places, Sum Output);

public sealed class WorkModule : Module
{
    internal static readonly TablePen<Id<Unit>, Job> Pen = new("jobs", 1);
    internal static readonly TablePen<Id<Unit>, Duty> DutyPen = new("duties", 1);
    public static readonly Table<Id<Unit>, Job> Jobs = Pen.Table;
    /// <summary>Who is away from their job this week and why: a quest, a loan, a lesson. Written by those modules; the job stays.</summary>
    public static readonly Table<Id<Unit>, Duty> Duties = DutyPen.Table;

    private static readonly Derived<int, Index<Id<Room>, Job>> ByRoom = new("jobs by room", (r, _) => new(r.Of(Jobs).Values, j => j.Room));
    private static readonly Derived<Id<Room>, Seq<Id<Unit>>> Crew = new("crew", (r, room) => new(r.Get(ByRoom, 0).At(room).Select(j => j.Unit)));
    private static readonly Derived<Id<Room>, Seq<Id<Unit>>> Workers = new("workers", (r, room) => new(r.Get(Crew, room).Where(u => r.Row(Duties, u) is null)));
    /// <summary>What a room makes in a week.</summary>
    public static readonly Stat<Id<Room>> Output = new("room.output", (r, room) => [new AllRooms(), .. r.Get(Workers, room).Select(u => new ThatUnit(u))]);
    public static readonly Derived<Id<Room>, RoomView> View = new("room", (r, id) =>
    {
        Room room = r.Row(FortModule.Rooms, id)!;
        BuildingDef def = r.Rules.Def(room.Building);
        Unit[] who = [.. r.Get(Workers, id).Select(u => r.Row(UnitsModule.Units, u)!)];
        Amount basis = new(who.Sum(u => u.Skills.GetValueOrDefault(def.Skill) * 100L * room.Tier));
        return new(id, room.Building, new(who.Select(u => u.Name)), def.Places, r.Raise(Output, id, basis));
    });

    public override void Add(Registry to)
    {
        to.Part(Jobs); to.Part(Duties);
        to.Command<GiveJob>(CanWork, (x, c) => x.Put(Pen, c.Unit, new(c.Unit, c.Room)));
        to.Offer<Id<Unit>>((r, u) => r.Of(FortModule.Rooms).Keys.Select(room => new GiveJob(u, room)));
        to.Hear<UnitLeft>((x, f) => { x.Drop(Pen, f.Unit); x.Drop(DutyPen, f.Unit); });
        to.Forbid<Demolish>((r, c) => r.Get(Crew, c.Room).Count > 0 ? new(Line.Of("work.still-used")) : null);
    }
    private static Refusal? CanWork(Reading r, GiveJob c) =>
        r.Row(UnitsModule.Units, c.Unit) is not { } u || r.Row(FortModule.Rooms, c.Room) is not { } room ? new(Line.Of("work.gone"))
        : u.Skills.GetValueOrDefault(r.Rules.Def(room.Building).Skill) == 0 ? new(Line.Of("work.no-skill", r.Rules.Def(room.Building).Skill))
        : r.Get(Crew, c.Room).Count >= r.Rules.Def(room.Building).Places ? new(Line.Of("work.full")) : null;

    public static void SetDuty(Change x, Id<Unit> unit, string why) => x.Put(DutyPen, unit, new(why));

    /// <summary>The step of the week in which the rooms work.</summary>
    public static void Run(Change x)
    {
        foreach (Id<Room> room in x.Now.Of(FortModule.Rooms).Keys)
            if (x.Now.Get(View, room) is { Workers.Count: > 0 } v) x.Tell(new Made(room, x.Now.Rules.Def(v.Building).Makes, v.Output.Total));
    }
}
