using System.Collections.Immutable;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Quests;
using Misfits.Prestige;
using Misfits.Stock;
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
    /// <summary>It helps in the port, where no test works.</summary>
    private static readonly Key<Background> Unhelpful = new("sailor");
    private static readonly Key<Strength> Surely = new("guaranteed");

    /// <summary>The start of a company, and a prison: a bed for four mercs, a cell for four thralls.</summary>
    public static TestGame New(params Key<BuildingKind>[] more) => Begun(Model.Again(), more);

    /// <summary>The same, and something of the test's own that gives bonuses or listens.</summary>
    public static TestGame With(Module own) => Begun(new([.. GameModules.All(), own]), []);

    private static TestGame Begun(TestGame game, Key<BuildingKind>[] more)
    {
        game.Do(change =>
        {
            change.Found([Dormitory, WorkYard, new("gate"), new("war-room")]);
            change.OpenAllOfTheGround();
            foreach (Key<BuildingKind> building in more.Prepend(Prison)) change.Build(building);
            change.HasHadItsFirstWeek();
        });
        return game;
    }

    public static void OpenAllOfTheGround(this Change change)
    {
        for (int column = 0; column < change.Now.The<FortNumbers>().Columns; column++) change.OpenUp(new(column, Spot.Ground));
    }

    /// <summary>What the gate brings is paid, and nobody waits for it.</summary>
    public static void HasHadItsFirstWeek(this Change change)
    {
        change.Put(PrestigeState.Rungs, change.Now.Rungs()[0].Key, new(change.Now.Week(), IsWaiting: false));
        Counting.CountNow(change);
    }

    /// <summary>The step of the ladder that stands at so much is reached, and has given what it gives.</summary>
    public static void HasReached(this Change change, int prestige)
    {
        Key<Rung> rung = change.Now.Rungs().Single(one => one.At == Amount.Of(prestige)).Key;
        change.Put(PrestigeState.Rungs, rung, new(change.Now.Week(), IsWaiting: false));
        change.Tell(new RungReached(rung, IsWaiting: false));
    }

    /// <summary>Whatever Prestige its tiers wait for was reached long ago: nobody hears of it now.</summary>
    public static void MayBeRaised(this Change change, Key<BuildingKind> building)
    {
        foreach (Rung rung in change.Now.Rungs().Where(rung => rung.OpensTiers.Any(tier => tier.Building == building)))
            if (change.Now.Paid(rung.Key) is null) change.Put(PrestigeState.Rungs, rung.Key, new(change.Now.Week(), IsWaiting: false));
    }

    /// <summary>Both steps of Auto are bought, though the building's tier wouldn't allow it yet. It isn't on.</summary>
    public static void HasAutoWithLimits(this Change change, Key<BuildingKind> building) => change.Put(FortState.Buildings, building, change.Now.Standing(building)! with { AutoLevel = 2 });

    /// <summary>The same, with this building at this tier, and enough gold and Prestige for everything.</summary>
    public static TestGame With(Key<BuildingKind> building, int tier, params Key<UpgradeKind>[] upgrades)
    {
        TestGame game = New();
        bool stands = game.Now.Standing(building) is not null;
        if (!stands) game.Do(change => change.Place(building, tier, change.Now.Def(building).Stands == Stands.BelowGround ? new(0, -2) : change.Now.PlacesFor(building)[0]));
        game.Hold([("gold", 1_000_000), ("prestige", 1_000_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, 1_000_000.0))]);
        game.Do(change => change.MayBeRaised(building));
        while (game.Now.Standing(building)!.Tier < tier) game.Must(new RaiseTier(building));
        foreach (Key<UpgradeKind> upgrade in upgrades) game.Must(new BuyUpgrade(upgrade));
        game.Hold([.. game.Now.Defs<Good>().Select(good => (good.Key.Name, 0.0))]);
        return game;
    }

    /// <summary>Exactly so much of each is there.</summary>
    public static void Hold(this TestGame game, params (string What, double HowMuch)[] held) => game.Do(change =>
    {
        foreach ((string what, double howMuch) in held) change.SetHeld(new(what), Much(howMuch));
    });

    public static Amount Held(this TestGame game, string what) => game.Now.Held(new(what));

    /// <summary>Another room of it, or the building itself.</summary>
    public static void Build(this Change change, Key<BuildingKind> building)
    {
        // The ground is kept for what stands only there.
        Spot where = change.Now.Def(building).Stands == Stands.OnGround ? change.Now.PlacesFor(building)[0] : change.Now.Openable().First(place => place.Floor < Spot.Ground);
        change.Place(building, change.Now.Standing(building)?.Tier ?? 1, where);
    }

    /// <summary>Somebody who joins now, with these skills, and in the best of spirits: they work at whatever level they have.</summary>
    public static Id<Unit> Joins(this TestGame game, Standing standing, params string[] skills)
    {
        Id<Unit> unit = default;
        game.Do(change =>
        {
            unit = change.Make(new(standing == Standing.Merc ? Standing.Merc : Standing.Captive, Line.Of("test/from")) { AsksNothing = true, Leans = skills.Select(skill => (Lean)new SkillLean(Surely, new(skill), Star.Lowest)).ToSeq() });
            change.Join(unit, standing, standing == Standing.Merc ? Arrival.Hired : Arrival.Captured);
        });
        game.Do(change => change.SetCarried(unit, int.MaxValue, int.MaxValue));
        return unit;
    }

    /// <summary>Somebody whose attributes and traits change nothing, with this one skill at exactly this level.</summary>
    public static Id<Unit> JoinsPlain(this TestGame game, Standing standing, string skill, int level, params string[] traits)
    {
        Id<Unit> unit = game.Joins(standing);
        Amount ordinary = game.Now.The<GrowthNumbers>().OrdinaryAttribute;
        game.Do(change =>
        {
            change.Put(UnitState.Units, unit, change.Now.Unit(unit) with { Traits = traits.Select(trait => new Key<Trait>(trait)).ToSeq(), Background = Unhelpful });
            Unit one = change.Now.Unit(unit);
            change.Put(UnitState.Units, unit, one with { Attributes = one.Attributes.Keys.ToImmutableSortedDictionary(attribute => attribute, attribute => ordinary - GivenTo(change.Now, attribute)) });
            change.Put(UnitState.Skills, unit, ImmutableSortedDictionary<Key<Skill>, OwnSkill>.Empty.Add(new(skill), new(Star.Highest, level, Amount.Zero)));
        });
        return unit;

        // By their people and traits.
        Amount GivenTo(Reading now, Key<AttributeKind> attribute) => new(now.BornAttribute(unit, attribute).Why.Sum(why => why.Plus));
    }

    /// <summary>Somebody with exactly these skills, all new to them, and with one star in those that everybody has. The first is their main one.</summary>
    public static Id<Unit> JoinsWith(this TestGame game, Standing standing, params (string Name, double Star)[] skills)
    {
        Id<Unit> unit = game.Joins(standing, skills[0].Name);
        while (game.Now.Unit(unit).MainSkill.Name != skills[0].Name)
        {
            game.Do(change => change.Leave(unit, Departure.Dismissed));
            unit = game.Joins(standing, skills[0].Name);
        }
        IEnumerable<(string Name, double Star)> common = game.Now.Defs<Skill>().Where(skill => skill.Group == SkillGroup.Common).Select(skill => (skill.Key.Name, 1.0));
        game.Do(change => change.Put(UnitState.Skills, unit, skills.Concat(common).DistinctBy(skill => skill.Name)
            .ToImmutableSortedDictionary(skill => new Key<Skill>(skill.Name), skill => new OwnSkill(Stars(skill.Star), 1, Amount.Zero))));
        return unit;
    }

    /// <summary>Whatever a test wants to be otherwise about them.</summary>
    public static void Becomes(this TestGame game, Id<Unit> unit, Func<Unit, Unit> otherwise) => game.Do(change => change.Put(UnitState.Units, unit, otherwise(change.Now.Unit(unit))));

    /// <summary>These traits and no others.</summary>
    public static void IsOnly(this TestGame game, Id<Unit> unit, params string[] traits) => game.Becomes(unit, who => who with { Traits = traits.Select(trait => new Key<Trait>(trait)).ToSeq() });

    /// <summary>A skill they haven't yet, one they can also forget again: neither their main one nor one everybody has.</summary>
    public static void Learns(this TestGame game, Id<Unit> unit, string skill, int level)
    {
        game.Do(change => change.AddSkill(change.Dice("test", unit.Number), unit, new(skill), Star.Of(2)));
        game.Knows(unit, skill, level);
    }

    /// <summary>One more skill, at exactly this level.</summary>
    public static void Knows(this TestGame game, Id<Unit> unit, string skill, int level) =>
        game.Do(change => change.Put(UnitState.Skills, unit, change.Now.SkillsOf(unit).SetItem(new(skill), new(Star.Highest, level, Amount.Zero))));

    /// <summary>With this attack and nothing else in a fight. Without a style they are no fighter, and make do with their main skill.</summary>
    public static void FightsWith(this TestGame game, Id<Unit> unit, Attack attack, string? mainSkill = null) => game.Do(change =>
    {
        change.Put(UnitState.Attacks, unit, attack);
        if (mainSkill is not null) change.Put(UnitState.Units, unit, change.Now.Unit(unit) with { MainSkill = new(mainSkill) });
    });

    /// <summary>A war or a pact, from this week on.</summary>
    public static Id<Relation> Between(this TestGame game, Key<Faction> one, Key<Faction> other, Key<RelationKind> kind, int weeks = 10)
    {
        Id<Relation> id = default;
        game.Do(change =>
        {
            id = change.NewId<Relation>();
            change.Put(FactionState.Relations, id, new(id, kind, one, other, change.Now.Week(), weeks));
            change.BeginRelation(id);
        });
        return id;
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

    /// <summary>The old one's quests are gone, and nothing else happens.</summary>
    public static void NextWeek(this TestGame game)
    {
        game.Do(QuestsModule.OldCardsGo);
        game.Do(CalendarModule.WeekTurns);
        game.Do(WorkModule.EndDuties);
    }

    public static Star Stars(double stars) => new((int)Math.Round(stars * Star.Of(1).Halves));

    public static Amount Much(double howMuch) => new((long)Math.Round(howMuch * 100));
}
