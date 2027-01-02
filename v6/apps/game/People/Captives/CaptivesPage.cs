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

namespace Misfits.Game.People.Captives;

/// <summary>
/// The captive list (concept-art.md): every captive in cards or rows, the newest first; at the right whoever is picked with all that can become of them; along the foot who
/// leaves when the week ends. What people ask for stands there too, once there are requests (6.9).
/// </summary>
internal sealed partial class CaptivesPage : PageInParts
{
    private const float Edge = 24, FootHigh = 118;
    public static readonly PeopleListState AtFirst = new(new([], new(SortKind.Newest)));

    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Action<Goes> _goes;
    private readonly Func<PeopleList> _makesList;
    private readonly LeavingRow _leaving;
    private readonly SignButton _close;
    private PeopleList _list = null!;
    private TopBar _bar = null!;
    private CaptiveSheet _sheet = null!;
    private CaptivesView? _shown;
    private Dictionary<Id<Unit>, ObeyingView> _captives = [];

    /// <param name="left">How the list was left the last time.</param>
    /// <param name="leaves">Keeps how it is now.</param>
    public CaptivesPage(KitTools kit, Playing playing, PeopleListState left, Action<PeopleListState> leaves, Action<Goes> goes, Action closes)
    {
        (_kit, _playing, _goes) = (kit, playing, goes);
        _close = new(kit, "cross", Line.Of("kit/close"), closes);
        _leaving = new(kit);
        _makesList = () => new(kit, Picking.OfCaptives, left, state =>
        {
            leaves(state);
            ShowPicked();
        }, () => new CaptiveRow(kit, person => _list!.Pick(person), unit => _captives.GetValueOrDefault(unit), Do, () => goes(Goes.Quests)), hasCards: true)
        {
            ComesRowByRow = true,
        };
    }

    internal PeopleList List => _list;

    protected override IEnumerable<Action> Parts(Func<FortPageView> fort)
    {
        if (_playing.Game() is { } game)
            foreach (Action ahead in game.CaptivesAhead()) yield return ahead;
        yield return () => _bar = new(_kit, _goes);
        yield return () => _bar.Show(fort().Bar);
        yield return () => _sheet = new(_kit, Do, _playing.Teaches);
        Resized += Lay;
        yield return () => _list = _makesList();
        yield return () => Put(_list);
        yield return () => ShowList();
        foreach (Action row in _list.RowByRow()) yield return row;
        yield return () => Put(_leaving);
        yield return () => Put(_sheet);
        yield return ShowPicked;
        yield return Draws;
        yield return () => Put(_close);
        yield return () => Put(_bar);
        yield return Draws;
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    protected override void Fill(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (ShowList()) ShowPicked();
    }

    private void Put(Control part)
    {
        AddChild(part);
        Lay();
    }

    /// <returns>Whether anything has changed.</returns>
    private bool ShowList()
    {
        if (_playing.Game()?.CaptivesView() is not { } view || view == _shown) return false;
        _shown = view;
        _captives = view.Captives.ToDictionary(one => one.Who.Unit);
        _list.Show(view.Captives.Select(one => one.Who).ToSeq());
        // A mark changes nothing about the person, only the button beside them.
        _list.Again();
        _leaving.Show(view);
        return true;
    }

    private void Do(Command does) => _playing.Does(does);

    internal void Pick(PersonView captive)
    {
        _list.Pick(captive);
        ShowPicked();
    }

    private void ShowPicked()
    {
        // At first it is somebody who is here.
        PersonView? picked = _list.Picked;
        if (_list.State.Picked is null && picked?.Stamp?.Kind == StampKind.Away) picked = _shown?.Captives.Select(one => one.Who).FirstOrDefault(one => one.Stamp?.Kind != StampKind.Away) ?? picked;
        _sheet.Visible = picked is not null;
        if (picked is not null && _playing.Game() is { } game && _captives.TryGetValue(picked.Unit, out ObeyingView? captive)) _sheet.Show(game.CaptiveDeeds(captive));
    }

    private void Lay()
    {
        if (Size.X <= 0) return;
        float side = _close.CustomMinimumSize.X, sheet = Size.X - LargePaper.Wide, wide = sheet - 2 * Edge;
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        Lie(_sheet, new(sheet, TopBar.High, LargePaper.Wide, Size.Y - TopBar.High));
        Lie(_list, new(Edge, TopBar.High + 6, wide, Size.Y - TopBar.High - FootHigh - 12));
        Lie(_leaving, new(Edge, Size.Y - FootHigh, wide, FootHigh - 8));
        Lie(_close, new(Size.X - side - 16, TopBar.High + 14, side, side));
    }

    private static void Lie(Control part, Rect2 place) => (part.Position, part.Size) = (place.Position, place.Size);
}
