using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.People;

/// <summary>
/// The Roster (concept-art.md): everybody of the company, mercs and thralls, in cards or rows; at the right whoever is picked, large, and the way to their page.
/// </summary>
internal sealed partial class RosterPage : Control, IOpenPage
{
    private const float Edge = 24;
    private readonly Playing _playing;
    private readonly TopBar _bar;
    private readonly PeopleList _list;
    private readonly PersonSheet _sheet;
    private readonly SignButton _close;
    private Seq<PersonView>? _people;

    /// <param name="left">How the list was left the last time.</param>
    /// <param name="leaves">Keeps how it is now.</param>
    /// <param name="opens">Opens somebody's own page.</param>
    public RosterPage(KitTools kit, Playing playing, PeopleListState left, Action<PeopleListState> leaves, Action<Id<Unit>> opens, Action<Goes> goes, Action closes)
    {
        _playing = playing;
        _bar = new(kit, goes);
        _close = new(kit, "cross", Line.Of("kit/close"), closes);
        _sheet = new(kit, person => opens(person.Unit));
        _list = new(kit, Picking.OfCompany, left, state =>
        {
            leaves(state);
            ShowPicked();
        });
    }

    internal PeopleList List => _list;

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _list, _sheet, _close, _bar }) AddChild(part);
        Resized += Lay;
        Lay();
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (_playing.Game()?.Roster() is not { } people || people == _people) return;
        _people = people;
        _list.Show(people);
        ShowPicked();
    }

    public bool StepBack() => false;

    private void ShowPicked()
    {
        _sheet.Visible = _list.Picked is not null;
        if (_list.Picked is { } picked) _sheet.Show(picked, _list.State.By.Sort, isPicked: false);
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        float side = _close.CustomMinimumSize.X, sheet = Size.X - PersonSheet.Wide;
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        Lie(_sheet, new(sheet, TopBar.High, PersonSheet.Wide, Size.Y - TopBar.High));
        Lie(_list, new(Edge, TopBar.High + 6, sheet - 2 * Edge, Size.Y - TopBar.High - 6));
        Lie(_close, new(Size.X - side - 16, TopBar.High + 14, side, side));
    }

    private static void Lie(Control part, Rect2 place) => (part.Position, part.Size) = (place.Position, place.Size);
}
