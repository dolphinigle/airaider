using System.Collections.Immutable;
using Misfits.Core;
namespace Misfits.Units;

public enum Standing { Merc, Captive, Thrall }
/// <summary>What everybody in the fort has. What only one system needs (a job, love, obedience) stands in that system, by the unit's id.</summary>
public sealed record Unit(Id<Unit> Id, string Name, Standing Standing, ImmutableSortedDictionary<string, int> Skills);
public sealed record UnitLeft(Id<Unit> Unit) : Fact;
public sealed record Dismiss(Id<Unit> Unit) : Command;
public sealed record ThatUnit(Id<Unit> Unit) : Whom;

public sealed class UnitsModule : Module
{
    internal static readonly TablePen<Id<Unit>, Unit> Pen = new("units", 1);
    public static readonly Table<Id<Unit>, Unit> Units = Pen.Table;

    public override void Add(Registry to)
    {
        to.Part(Units);
        to.Kind<ThatUnit>("unit"); to.Kind<UnitLeft>("unit-left");
        to.Command<Dismiss>((r, c) => r.Row(Units, c.Unit) is null ? new(Line.Of("units.nobody")) : null, (x, c) => Leave(x, c.Unit));
        to.Offer<Id<Unit>>((_, u) => [new Dismiss(u)]);
    }
    public static void Join(Change x, Unit u) => x.Put(Pen, u.Id, u);
    public static void Leave(Change x, Id<Unit> u) { x.Drop(Pen, u); x.Tell(new UnitLeft(u)); }
}
