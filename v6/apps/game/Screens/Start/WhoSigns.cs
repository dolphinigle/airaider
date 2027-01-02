using Misfits.Core;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>Two signs for man and woman, and one for each people with what it brings under the pointer. Where they stand is the page's own.</summary>
internal sealed class WhoSigns
{
    private readonly (Gender Gender, FramedSign Sign)[] _genders;
    private readonly (Key<Units.People> People, FramedSign Sign)[] _peoples;

    public WhoSigns(StartTools tools, Action<Gender> picksGender, Action<Key<Units.People>> picksPeople)
    {
        _genders = [.. new[] { Gender.Man, Gender.Woman }.Select(gender =>
            (gender, new FramedSign(tools.Kit, Signs.Of(gender), () => picksGender(gender)) { Tip = new(gender == Gender.Man ? Line.Of("people/man") : Line.Of("people/woman")) }))];
        _peoples = [.. tools.Founder.Reading.PeoplesToBe().Select(people => (people.Key, new FramedSign(tools.Kit, Signs.Of(people.Key), () => picksPeople(people.Key))
        {
            Tip = new(people.Name) { Rows = people.Does.Select(does => new TipRow(does.Name, (does.Number as FactNumber.Change)?.By)).ToSeq() },
        }))];
    }

    public IReadOnlyList<FramedSign> Genders => [.. _genders.Select(one => one.Sign)];
    public IReadOnlyList<FramedSign> Peoples => [.. _peoples.Select(one => one.Sign)];

    public void Show(Gender? gender, Key<Units.People>? people)
    {
        foreach ((Gender of, FramedSign sign) in _genders) sign.IsOn = of == gender;
        foreach ((Key<Units.People> of, FramedSign sign) in _peoples) sign.IsOn = of == people;
    }
}
