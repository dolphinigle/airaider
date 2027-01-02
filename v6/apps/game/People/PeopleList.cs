using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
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
    private const float RowGap = 4;
    private readonly KitTools _kit;
    private readonly PickerBar _bar;
    private readonly Control _below = new() { SizeFlagsVertical = SizeFlags.ExpandFill, SizeFlagsHorizontal = SizeFlags.ExpandFill };
    private readonly Action<PeopleListState> _changed;
    private Seq<PersonView> _all = [], _shown = [];
    private readonly Func<ListRow> _row;
    private readonly Func<PersonPaper> _card;
    private readonly List<PersonPaper> _papers = [];
    private ScrollList? _list;

    /// <param name="changed">Somebody else is picked, or it is sorted in another way: for the desk and for what stands beside the list.</param>
    /// <param name="row">A row of the list's own. None: it is the Roster's, and there are cards too.</param>
    /// <param name="hasCards">There are cards beside its own rows.</param>
    /// <param name="card">A card of the list's own, as high as the others. There are no rows then.</param>
    public PeopleList(KitTools kit, Seq<Seq<PersonFilter>> filters, PeopleListState state, Action<PeopleListState> changed, Func<ListRow>? row = null, bool hasCards = false, Func<Action<PersonView>, PersonPaper>? card = null)
    {
        _row = row ?? (() => new PersonRow(kit, Pick));
        _card = card is null ? () => new PersonCard(kit, Pick) : () => card(Pick);
        (_kit, State, _changed) = (kit, state, changed);
        AddThemeConstantOverride("separation", 10);
        _bar = new(kit, filters, () => _all, _below, by => Become(State with { By = by }), card is null && (row is null || hasCards) ? isCards => Become(State with { IsCards = isCards }) : null);
        AddChild(_bar);
        AddChild(_below);
    }

    public PeopleListState State { get; private set; }

    /// <summary>Who stands large beside it: the one picked, or the first.</summary>
    public PersonView? Picked => (KeepsPicked ? _all : _shown).FirstOrDefault(person => person.Unit == State.Picked) ?? _shown.FirstOrDefault();

    /// <summary>Whoever is picked stays so when a filter leaves them out.</summary>
    public bool KeepsPicked { get; init; }

    public void Show(Seq<PersonView> people)
    {
        _all = people;
        Fill();
    }

    /// <summary>Its rows wait for <see cref="RowByRow"/>.</summary>
    internal bool ComesRowByRow { get; set; }

    internal PickerBar Bar => _bar;

    /// <summary>The rows come a few in a frame, while its page is being made.</summary>
    internal IEnumerable<Action> RowByRow(int inAFrame = 3)
    {
        bool isMissing = true;
        ComesRowByRow = false;
        yield return PageInParts.Draws;
        while (isMissing)
        {
            yield return () => isMissing = _list is { } list && list.MakeMore(inAFrame);
            yield return PageInParts.Draws;
        }
    }

    /// <summary>What the rows show beside the people is another now.</summary>
    /// <param name="only">Only beside this one.</param>
    internal void Again(Id<Unit>? only = null)
    {
        foreach (PersonPaper paper in _papers)
            if (only is null || paper.Person?.Unit == only) paper.Again();
    }

    internal void Pick(PersonView person)
    {
        if (person.Unit == Picked?.Unit) return;
        Become(State with { Picked = person.Unit });
    }

    /// <summary>Scrolls to whoever is picked, if they are out of sight.</summary>
    internal void Reveal()
    {
        if (_list is { Size.Y: > 0 } && Picked is { } picked && _shown.Index().FirstOrDefault(one => one.Item.Unit == picked.Unit) is { Item: not null, Index: var at }) _list.Reveal(at);
    }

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
            _papers.Clear();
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
                ? new(_kit, PersonCard.High, () => Made(_card()), (card, at) => Put((PersonPaper)card, at), Line.Of("people/nobody")) { Columns = 2 }
                : new(_kit, ListRow.High, () => Made(_row()), (row, at) => Put((ListRow)row, at), Line.Of("people/nobody")) { Gap = RowGap };
            if (ComesRowByRow) _list.MakeMore(0);
            _list.SetAnchorsPreset(LayoutPreset.FullRect);
            _below.AddChild(_list);
            _below.MoveChild(_list, 0);
        }
        _list.Show(_shown.Count);
    }

    private void Put(PersonPaper paper, int at) => paper.Show(_shown[at], State.By.Sort, _shown[at].Unit == Picked?.Unit);

    private PersonPaper Made(PersonPaper paper)
    {
        _papers.Add(paper);
        return paper;
    }
}
