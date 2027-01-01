using Misfits.Calendar;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>A wound somebody has until it is treated. Two of a kind are two wounds.</summary>
/// <param name="Name">Which of the names this kind has at this star, from 1.</param>
public sealed record Injury(Id<Injury> Id, Id<Unit> Unit, Key<InjuryKind> Kind, Star Star, int Name, int Week);

/// <summary>Who is hurt, and how badly.</summary>
public static class Wounds
{
    private static readonly Index<Id<Unit>, Injury> ByUnit = new("wounds by unit", reading => reading.Of(UnitState.Injuries.Table).Values, wound => wound.Unit);

    /// <summary>The oldest first.</summary>
    public static Seq<Injury> WoundsOf(this Reading reading, Id<Unit> unit) => reading.At(ByUnit, unit);

    /// <summary>The one with the most stars, and of those the oldest.</summary>
    public static Injury? WorstWoundOf(this Reading reading, Id<Unit> unit) => reading.WoundsOf(unit).MaxBy(wound => wound.Star);

    /// <summary>Fit for nothing but a sickbed.</summary>
    public static bool IsLaidUp(this Reading reading, Id<Unit> unit) => reading.WoundsOf(unit).Count >= reading.The<WoundNumbers>().Most;

    /// <summary>What it costs to have a wound treated, and what a potion against it is worth.</summary>
    public static Amount FeeOf(this Reading reading, Star wound) => reading.The<WoundNumbers>().Fees[wound];

    public static Line NameOf(Injury wound) => Line.Of($"units/injuries/{wound.Kind}/{InjuryKind.NameOf(wound.Star, wound.Name)}");

    /// <summary>Hurts them somewhere. Whoever is laid up already is spared: then there is no wound.</summary>
    public static Injury? Wound(this Change change, Dice dice, Id<Unit> unit, Star star, bool isAtHome = false)
    {
        if (change.Now.IsLaidUp(unit)) return null;
        Injury wound = new(change.NewId<Injury>(), unit, dice.Pick(change.Now.Defs<InjuryKind>()).Key, star, 1 + dice.Below(InjuryKind.NamesPerStar), change.Now.Week());
        change.Put(UnitState.Injuries, wound.Id, wound);
        change.Tell(new Wounded(unit, wound, isAtHome));
        if (change.Now.IsLaidUp(unit)) change.Tell(new LaidUp(unit));
        return wound;
    }

    /// <param name="by">Whoever treated it; none: a potion did, or nobody works where they lay.</param>
    public static void Heal(this Change change, Id<Injury> wound, Id<Unit>? by)
    {
        Injury was = change.Now.Row(UnitState.Injuries.Table, wound) ?? throw new InvalidOperationException($"There is no {wound}.");
        change.Drop(UnitState.Injuries, wound);
        change.Tell(new Healed(was.Unit, was, by));
    }
}
