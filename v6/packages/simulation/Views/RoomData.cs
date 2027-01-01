using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What the data view shows of every room (point 2217).</summary>
public enum DataOf { Work, Spirits, Gold, Prestige, Injuries }

/// <summary>How well a room does in that.</summary>
public enum RoomState
{
    /// <summary>There is nothing to tell of it.</summary>
    None,
    Good,
    /// <summary>Something is short, or it costs something.</summary>
    Fair,
    /// <summary>It stands still, or goes badly.</summary>
    Bad,
}

/// <param name="Number">None, where there is nothing to tell.</param>
public sealed record DataNumber(DataOf Of, RoomState State, Amount? Number);

/// <summary>The five numbers of a building, in the order of their buttons.</summary>
/// <param name="Where">Its first room.</param>
public sealed record RoomDataView(Key<BuildingKind> Building, Spot Where, Line Name, Seq<DataNumber> Numbers)
{
    public DataNumber Of(DataOf what) => Numbers[(int)what];
}

public static class RoomDataShown
{
    public static Seq<RoomDataView> RoomData(this Reading reading, Forecast? coming)
    {
        HashSet<Key<BuildingKind>> starved = coming is null ? [] : [.. coming.Told.OfType<ToggleStarved>().Select(one => one.Building)];
        return reading.Buildings().Select(building =>
        {
            Key<BuildingKind> kind = building.Kind;
            Seq<Id<Unit>> people = reading.Def(kind).Jobs.SelectMany(job => reading.Sitting(new(kind, job.Name))).ToSeq();
            return new RoomDataView(kind, reading.RoomsOf(kind)[0], reading.BuildingName(kind), [Work(reading, kind, starved.Contains(kind)), Spirits(reading, people), Gold(reading, kind, people), Prestige(reading, kind), Injuries(reading, people)]);
        }).ToSeq();
    }

    // Red: people are there and nothing comes of it. Amber: something it needs is missing.
    private static DataNumber Work(Reading reading, Key<BuildingKind> building, bool isStarved)
    {
        if (reading.TurnOf(building) is not { } turn || turn.Workers.Count == 0) return Nothing(DataOf.Work);
        bool isShort = isStarved || turn.Toggles.Any(toggle => !toggle.Runs) || turn.Tiles?.Tiles.Any(tile => tile.Stop == TileStop.GoodsShort) == true;
        return new(DataOf.Work, turn.Output <= Amount.Zero ? RoomState.Bad : isShort ? RoomState.Fair : RoomState.Good, turn.Output);
    }

    // Morale or Terror of everybody in it. Amber: it doesn't carry somebody's level; red: nobody's.
    private static DataNumber Spirits(Reading reading, Seq<Id<Unit>> people)
    {
        if (people.Count == 0) return Nothing(DataOf.Spirits);
        int held = people.Count(unit => reading.CarriedLevel(unit) < reading.LevelOf(unit));
        return new(DataOf.Spirits, held == 0 ? RoomState.Good : held < people.Count ? RoomState.Fair : RoomState.Bad, people.Aggregate(Amount.Zero, (all, unit) => all + reading.SpiritsNow(unit).Points) / Amount.Of(people.Count));
    }

    // What its goods are worth, without what they are made of, what its toggles take and the wages.
    private static DataNumber Gold(Reading reading, Key<BuildingKind> building, Seq<Id<Unit>> people)
    {
        Amount gold = -people.Aggregate(Amount.Zero, (all, unit) => all + reading.WageOf(unit));
        if (reading.TurnOf(building) is { } turn)
        {
            foreach (ToggleTurn toggle in turn.Toggles.Where(toggle => toggle.Runs)) gold -= Worth(toggle.Good, toggle.Takes);
            foreach (TileWeek tile in turn.Tiles?.Tiles ?? [])
            {
                if (tile.Recipe is not { } key || tile.Makes <= Amount.Zero) continue;
                Recipe recipe = reading.Def(key);
                if (reading.GoodOf(recipe.Makes) is { } good) gold += Worth(good.Key, tile.Makes);
                foreach ((int at, Key<Good> from) in recipe.From.Index()) gold -= Worth(from, tile.Uses[at]);
            }
        }
        return gold == Amount.Zero ? Nothing(DataOf.Gold) : new(DataOf.Gold, gold > Amount.Zero ? RoomState.Good : RoomState.Fair, gold);

        Amount Worth(Key<Good> good, Amount howMuch) => howMuch * reading.WorthInGold(good).AsShare();
    }

    // What it gives; else what it holds.
    private static DataNumber Prestige(Reading reading, Key<BuildingKind> building)
    {
        if (reading.Def(building).Group == BuildingGroup.Prestige && reading.PrestigeOf(building, reading.TurnOf(building)?.Output ?? Amount.Zero) is var gives && gives > Amount.Zero) return new(DataOf.Prestige, RoomState.Good, gives);
        Amount holds = reading.PrestigeHeldBy(building);
        return holds > Amount.Zero ? new(DataOf.Prestige, RoomState.Fair, -holds) : Nothing(DataOf.Prestige);
    }

    private static DataNumber Injuries(Reading reading, Seq<Id<Unit>> people)
    {
        if (people.Count == 0) return Nothing(DataOf.Injuries);
        int hurt = people.Count(unit => reading.WoundsOf(unit).Count > 0);
        return new(DataOf.Injuries, hurt == 0 ? RoomState.Good : hurt < people.Count ? RoomState.Fair : RoomState.Bad, Amount.Of(hurt));
    }

    private static DataNumber Nothing(DataOf what) => new(what, RoomState.None, null);
}
