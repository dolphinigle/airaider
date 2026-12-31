using System.Collections.Immutable;

namespace Misfits.Core.Tests.World;

// A tiny game to try the core with. Each file is one made-up module, built as a real one would be.

internal sealed record Unit(Id<Unit> Id, string Name, ImmutableSortedDictionary<string, int> Skills);

internal sealed record UnitLeft(Id<Unit> Unit) : Fact;

internal sealed record Hire(string Name, string Skill, int Level) : Command;
internal sealed record Dismiss(Id<Unit> Unit) : Command;
internal sealed record Rename(Id<Unit> Unit, string Name) : Command;

internal sealed class UnitsModule : Module
{
    private static readonly TablePen<Id<Unit>, Unit> Pen = new("units", 1);
    public static readonly Table<Id<Unit>, Unit> Units = Pen.Table;

    public override void Add(Registry to)
    {
        to.Part(Units);
        to.Fact<UnitLeft>();
        to.Called(reading => reading.Of(Units).Keys, (reading, unit) => reading.Row(Units, unit)?.Name ?? "somebody who left");
        to.Command<Hire>((_, _) => null, (change, hire) =>
        {
            Id<Unit> id = change.NewId<Unit>();
            change.Put(Pen, id, new(id, hire.Name, ImmutableSortedDictionary<string, int>.Empty.Add(hire.Skill, hire.Level)));
        });
        to.Command<Rename>(
            (reading, rename) => MustBeHere(reading, rename.Unit),
            (change, rename) => change.Put(Pen, rename.Unit, change.Now.Row(Units, rename.Unit)! with { Name = rename.Name }));
        to.Command<Dismiss>((reading, dismiss) => MustBeHere(reading, dismiss.Unit), (change, dismiss) =>
            Leave(change, dismiss.Unit));
        to.Offer<Id<Unit>>((_, unit) => [new Dismiss(unit)]);
    }

    public static void Leave(Change change, Id<Unit> unit)
    {
        change.Drop(Pen, unit);
        change.Tell(new UnitLeft(unit));
    }

    private static Refusal? MustBeHere(Reading reading, Id<Unit> unit) => reading.Row(Units, unit) is null ? Refusal.Because("units/nobody") : null;
}
