using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>The row of the Roster and of the captives: skills, then Morale and relic.</summary>
internal sealed partial class PersonRow(KitTools kit, Action<PersonView> picks) : ListRow(kit, picks)
{
    private const float Own = 78;

    protected override void LayOwn(PersonView person)
    {
        float end = Size.X - Own - Inset;
        Skills(person, new(From, Inset, end - From, High - 2 * Inset), 74);
        Spirits(person, new(end + Inset, Inset, Own - Inset, 27));
        if (person.Captive is null) Relic(person, new(end + Inset + 14, 37, 48, 48), Under, hasEmpty: true);
    }
}
