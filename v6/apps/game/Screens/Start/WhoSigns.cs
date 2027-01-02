using Misfits.Core;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>Two signs for man and woman, and one for each people with what it brings under the pointer. Where they stand is the page's own.</summary>
internal sealed class WhoSigns
{
    private readonly (Gender Gender, Toggle Sign)[] _genders;
    private readonly (Key<Units.People> People, Toggle Sign)[] _peoples;

    public WhoSigns(StartTools tools, float size, Action<Gender> picksGender, Action<Key<Units.People>> picksPeople)
    {
        _genders = [.. new[] { Gender.Woman, Gender.Man }.Select(gender =>
            (gender, new Toggle(tools.Kit, Signs.Of(gender), gender == Gender.Man ? Line.Of("people/man") : Line.Of("people/woman"), () => picksGender(gender), size) { HasEdge = true }))];
        _peoples = [.. tools.Founder.Reading.PeoplesToBe().Select(people => (people.Key, new Toggle(tools.Kit, Signs.Of(people.Key), people.Name, () => picksPeople(people.Key), size)
        {
            HasEdge = true,
            Tip = new(people.Name) { Rows = people.Does.Select(does => new Misfits.Game.Kit.Layers.TipRow(does.Name, (does.Number as FactNumber.Change)?.By)).ToSeq() },
        }))];
    }

    public IReadOnlyList<Toggle> Genders => [.. _genders.Select(one => one.Sign)];
    public IReadOnlyList<Toggle> Peoples => [.. _peoples.Select(one => one.Sign)];

    public void Show(Gender? gender, Key<Units.People>? people)
    {
        foreach ((Gender of, Toggle sign) in _genders) sign.IsOn = of == gender;
        foreach ((Key<Units.People> of, Toggle sign) in _peoples) sign.IsOn = of == people;
    }
}
