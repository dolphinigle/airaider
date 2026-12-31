using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.TestCompany;

/// <summary>A fort with a dormitory and a prison, and people who can do what a test needs.</summary>
public static class Company
{
    public static readonly Key<BuildingKind> Dormitory = new("dormitory"), Prison = new("prison"), Farm = new("farm"), Kitchen = new("kitchen"), Smithy = new("smithy"), Torture = new("torture-chamber"),
        WorkYard = new("work-yard"), Colosseum = new("colosseum"), Watchtower = new("watchtower");
    public static readonly Seat Farmer = new(Farm, "farmer"), Cook = new(Kitchen, "cook"), Torturer = new(Torture, "torturer"), Laborer = new(WorkYard, "laborer"), Gladiator = new(Colosseum, "gladiator"),
        Overseer = new(Watchtower, "overseer");

    private static readonly TestGame Model = new(GameModules.All());
    private static readonly Key<Strength> Surely = new("guaranteed");

    /// <summary>The start of a company, and a prison: a bed for four mercs, a cell for four thralls.</summary>
    public static TestGame New(params Key<BuildingKind>[] more)
    {
        TestGame game = Model.Again();
        game.Do(change =>
        {
            change.Found([Dormitory, WorkYard, new("gate"), new("war-room")]);
            foreach (Key<BuildingKind> building in more.Prepend(Prison)) change.Build(building);
        });
        return game;
    }

    /// <summary>Another room of it, or the building itself.</summary>
    public static void Build(this Change change, Key<BuildingKind> building)
    {
        bool stands = change.Now.Standing(building) is not null;
        // The ground is kept for what stands only there.
        Spot where = change.Now.Def(building).Stands == Stands.OnGround ? change.Now.PlacesFor(building)[0] : change.Now.Openable().First(place => place.Floor < Spot.Ground);
        change.Place(building, tier: 1, where);
        change.Tell(stands ? new RoomAdded(building, where) : new BuildingBuilt(building, where));
    }

    /// <summary>Somebody who joins now, with these skills.</summary>
    public static Id<Unit> Joins(this TestGame game, Standing standing, params string[] skills)
    {
        Id<Unit> unit = default;
        game.Do(change =>
        {
            unit = change.Make(new(standing == Standing.Merc ? Standing.Merc : Standing.Captive, Line.Of("test/from")) { Leans = skills.Select(skill => (Lean)new SkillLean(Surely, new(skill), Star.Lowest)).ToSeq() });
            change.Join(unit, standing, standing == Standing.Merc ? Arrival.Hired : Arrival.Captured);
        });
        return unit;
    }

    /// <summary>The same without this skill.</summary>
    public static Id<Unit> JoinsWithout(this TestGame game, Standing standing, string skill)
    {
        while (true)
        {
            Id<Unit> unit = game.Joins(standing);
            if (!game.Now.SkillsOf(unit).ContainsKey(new(skill))) return unit;
            game.Do(change => change.Leave(unit, Departure.Dismissed));
        }
    }

    public static void Hurt(this TestGame game, Id<Unit> unit, int wounds) => game.Do(change =>
    {
        for (int wound = 0; wound < wounds; wound++) change.Wound(change.Dice("test", wound), unit, Star.Lowest);
    });

    public static Seq<Fact> HealAll(this TestGame game, Id<Unit> unit) => game.Do(change =>
    {
        foreach (Injury wound in change.Now.WoundsOf(unit)) change.Heal(wound.Id, by: null);
    });

    public static void NextWeek(this TestGame game)
    {
        game.Do(CalendarModule.WeekTurns);
        game.Do(WorkModule.EndDuties);
    }

    public static Amount Much(double howMuch) => new((long)Math.Round(howMuch * 100));
}
