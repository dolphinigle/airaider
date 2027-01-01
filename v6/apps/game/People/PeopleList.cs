using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>How a list of people was left. The desk keeps it for each list.</summary>
public sealed record PeopleListState(PickedBy By, bool IsCards = true, Id<Unit>? Picked = null)
{
    public static readonly PeopleListState AtFirst = new(PickedBy.Everybody);
}

/// <summary>
/// Every list of people: the bar, and below it cards or rows (points 4117, 4173). Only who is in sight is there at all, so nobody else moves either.
/// </summary>
internal sealed partial class PeopleList : VBoxContainer
{
    private readonly KitTools _kit;
    private readonly PickerBar _bar;
    private readonly Control _below = new() { SizeFlagsVertical = SizeFlags.ExpandFill, SizeFlagsHorizontal = SizeFlags.ExpandFill };
    private readonly Action<PeopleListState> _changed;
    private Seq<PersonView> _all = [], _shown = [];
    private ScrollList? _list;

    /// <param name="changed">Somebody else is picked, or it is sorted in another way: for the desk and for what stands beside the list.</param>
    public PeopleList(KitTools kit, Seq<Seq<PersonFilter>> filters, PeopleListState state, Action<PeopleListState> changed)
    {
        (_kit, State, _changed) = (kit, state, changed);
        AddThemeConstantOverride("separation", 10);
        _bar = new(kit, filters, () => _all, _below, by => Become(State with { By = by }), isCards => Become(State with { IsCards = isCards }));
        AddChild(_bar);
        AddChild(_below);
    }

    public PeopleListState State { get; private set; }

    /// <summary>Who stands large beside it: the one picked, or the first.</summary>
    public PersonView? Picked => _shown.FirstOrDefault(person => person.Unit == State.Picked) ?? _shown.FirstOrDefault();

    public void Show(Seq<PersonView> people)
    {
        _all = people;
        Fill();
    }

    internal PickerBar Bar => _bar;

    /// <summary>How far down it is, in points.</summary>
    internal void ScrollTo(float down) => _list?.ScrollTo(down);

    private void Become(PeopleListState state)
    {
        bool isOther = state.IsCards != State.IsCards;
        State = state;
        if (isOther)
        {
            _list?.QueueFree();
            _list = null;
        }
        Fill();
        _changed(state);
    }

    private void Fill()
    {
        _shown = _all.By(State.By);
        _bar.Show(State.By, State.IsCards, _shown.Count, _all.Count);
        if (_list is null)
        {
            _list = State.IsCards
                ? new(_kit, PersonCard.High, () => new PersonCard(_kit, Pick), (row, at) => Put((PersonCard)row, at), Line.Of("people/nobody")) { Columns = 2 }
                : new(_kit, PersonRow.High, () => new PersonRow(_kit, Pick), (row, at) => Put((PersonRow)row, at), Line.Of("people/nobody"));
            _list.SetAnchorsPreset(LayoutPreset.FullRect);
            _below.AddChild(_list);
            _below.MoveChild(_list, 0);
        }
        _list.Show(_shown.Count);
    }

    private void Put(PersonPaper paper, int at) => paper.Show(_shown[at], State.By.Sort, _shown[at].Unit == Picked?.Unit);

    private void Pick(PersonView person)
    {
        if (person.Unit == Picked?.Unit) return;
        Become(State with { Picked = person.Unit });
    }
}
