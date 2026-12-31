using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Relations;

/// <summary>What a child does to the two whose it is, and to her who bears it.</summary>
internal static class ParentsTogether
{
    /// <summary>One of two parents, seen from them.</summary>
    private readonly record struct Parent(Id<Unit> Unit, Id<Unit> Other, bool IsExpecting);

    private static readonly Index<Id<Unit>, Parent> ByUnit = new("parents by unit", All, row => row.Unit);

    public static (bool Expect, bool Have) ChildOf(this Reading reading, Id<Unit> a, Id<Unit> b)
    {
        (bool expect, bool have) = (false, false);
        foreach (Parent parent in reading.At(ByUnit, a))
            if (parent.Other == b) (expect, have) = (expect || parent.IsExpecting, have || !parent.IsExpecting);
        return (expect, have);
    }

    /// <summary>Who bears it. Nobody does after a ritual.</summary>
    public static Id<Unit>? MotherOf(this Reading reading, Child child) => (reading.Unit(child.Parents.First).Gender, reading.Unit(child.Parents.Second).Gender) switch
    {
        (Gender.Woman, Gender.Man) => child.Parents.First,
        (Gender.Man, Gender.Woman) => child.Parents.Second,
        _ => null,
    };

    public static void Add(Registry to) => to.GivesTo<OneUnit>((reading, stat, whom) => stat == WorkModule.UnitWork && IsHeavilyPregnant(reading, whom.Unit)
        ? [new Bonus(Line.Of("relations/heavily-pregnant"), whom) { Times = reading.The<RelationNumbers>().Children.HeavyWork }] : []);

    /// <summary>In the last weeks before the birth, and until it is shown.</summary>
    private static bool IsHeavilyPregnant(Reading reading, Id<Unit> unit)
    {
        foreach (Child child in reading.Of(RelationState.Children.Table).Values)
            if (child.Stage == ChildStage.Expected && reading.MotherOf(child) == unit) return child.Next is not { } birth || birth - reading.Week() <= reading.The<RelationNumbers>().Children.HeavyFor;
        return false;
    }

    private static IEnumerable<Parent> All(Reading reading)
    {
        foreach (Child child in reading.Of(RelationState.Children.Table).Values)
            if (child.Stage == ChildStage.Expected) foreach (Parent parent in Both(child.Parents.First, child.Parents.Second, isExpecting: true)) yield return parent;
        // A parent who never lived here needs no row.
        foreach (Person person in reading.Of(RelationState.Kin.Table).Values)
            if (person.Parents.Select(parent => reading.Person(parent).Unit).OfType<Id<Unit>>().ToArray() is [var one, var other]) foreach (Parent parent in Both(one, other, isExpecting: false)) yield return parent;

        static Parent[] Both(Id<Unit> one, Id<Unit> other, bool isExpecting) => [new(one, other, isExpecting), new(other, one, isExpecting)];
    }
}
