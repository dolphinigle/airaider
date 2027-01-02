using Misfits.Core;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>Who is what to somebody (points 3845, 4035): their partner, their family, then by how much they feel for each other.</summary>
/// <param name="Colleagues">So many more are here who mean nothing to them.</param>
public sealed record CloseToView(Id<Unit> Whose, Seq<CloseOneView> All, int Colleagues);

/// <param name="Unit">None: a relative who never was one of us.</param>
/// <param name="Look">None: nobody has seen them.</param>
/// <param name="What">"father of Bera, good friend".</param>
/// <param name="Opinion">They have of each other. None: they aren't here, so nothing goes on between them.</param>
/// <param name="Why">What makes them get along, or not.</param>
/// <param name="HasPage">They are here, so they can be looked at.</param>
public sealed record CloseOneView(Id<Unit>? Unit, Key<Look>? Look, Said Name, Line What, CloseKind Kind, Amount? Opinion, Seq<Line> Why, bool HasPage);

public enum CloseKind { Partner, Family, Friendly, Hostile }

public static class CloseToShown
{
    private static readonly Derived<Id<Unit>, CloseToView> Whose = new("who is close to them, as their page shows it", View);

    public static CloseToView CloseTo(this Reading reading, Id<Unit> unit) => reading.Get(Whose, unit);

    private static CloseToView View(Reading reading, Id<Unit> id)
    {
        Relationships all = reading.RelationshipsOf(id);
        return new(id, all.All.Select(one => new CloseOneView(one.Unit, one.Unit is { } unit ? reading.Unit(unit).Look : null, one.Name, one.What, KindOf(one), one.Feeling?.Opinion, one.Feeling?.Why ?? [], one.Unit is { } who && reading.HasPage(who))).ToSeq(), all.Colleagues);
    }

    private static CloseKind KindOf(Relation one) => one.Feeling switch
    {
        null => CloseKind.Family,
        { Romance.IsCouple: true } => CloseKind.Partner,
        { Kin: not null } => CloseKind.Family,
        { Opinion: var opinion } => opinion < Amount.Zero ? CloseKind.Hostile : CloseKind.Friendly,
    };
}
