using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People.Items;
using Misfits.Game.Screens;
using Misfits.Relics;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.People.Relics;

/// <summary>
/// The relic page (concept-art.md): at the left the relics, in the middle the one in hand, at the right the people, with all that it would change for each. Somebody
/// who is picked puts the relics in the order of what those do for them.
/// </summary>
internal sealed partial class RelicsPage : Control, IOpenPage
{
    private const float Left = 30, LeftWide = 560, Middle = 612, MiddleWide = 560, Right = 1194, RightWide = 702, Top = 62, ListTop = 128;
    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly Playing _playing;
    private readonly TopBar _bar;
    private readonly ScrollList _list, _people;
    private readonly PickerBar _picker;
    private readonly RelicSheet _sheet;
    private readonly Toggle _free;
    private readonly Words _empty;
    private Seq<RelicSheetView>? _all;
    private Seq<RelicSheetView> _shown = [];
    private Seq<WearerView> _wearers = [], _seen = [];
    private PickedBy _by = new([], new(SortKind.Gain));
    private Id<Relic>? _relic;
    private Id<Unit>? _who;

    /// <param name="uses">Opens the Inventory with this orb in hand and the relic picked.</param>
    public RelicsPage(KitTools kit, OpenThings open, Playing playing, Action<ItemView, Id<Relic>> uses, Action<Goes> goes, Action closes)
    {
        (_kit, _open, _playing) = (kit, open, playing);
        _bar = new(kit, goes);
        _list = new(kit, UserRow.High, () => new RelicRow(kit, relic => Pick(relic.Relic)), (row, at) => ((RelicRow)row).Show(_shown[at].Card, null, _shown[at].Card.Relic == _relic), Line.Of("relics-page/none")) { Gap = 6 };
        _people = new(kit, WearerRow.High, () => new WearerRow(kit, person => Pick(person.Unit), Give), (row, at) => ((WearerRow)row).Show(_seen[at], _seen[at].Who.Unit == _who), Line.Of("relics-page/nobody")) { Gap = 6 };
        _picker = new(kit, Picking.OfCompany, () => _wearers.Select(one => one.Who).ToSeq(), this, by => { _by = by; ShowPeople(); }, asCards: null) { HasGain = true };
        _sheet = new(kit, command => _playing.Does(command), item => uses(item, _relic!.Value), Sell);
        _free = new(kit, null, Line.Of("relics-page/loose"), () => { _free!.IsOn = !_free.IsOn; ShowRelics(); }) { HasEdge = true };
        _empty = new(kit, Line.Of("relics-page/none"), TextSize.Strong) { Wraps = true, Ink = Colours.Faint, Align = HorizontalAlignment.Center };
        Lie(new Icon(kit, "menus-and-layers/relics", null), new(Left, Top, 52, 52));
        Lie(new Words(kit, Line.Of("relics-page/title"), TextSize.Title, Weight.Heavy) { IsSign = true }, new(Left + 64, Top, 260, 52));
        Lie(_free, new(Left + LeftWide - 190, Top + 4, 180, 46));
        Lie(_list, new(Left, ListTop, LeftWide, 1080 - ListTop - 10));
        Lie(_sheet, new(Middle, Top + 4, MiddleWide, 1080 - Top - 18));
        Lie(_empty, new(Middle, 420, MiddleWide, 120));
        Lie(_picker, new(Right, Top, RightWide - 62, PickerBar.High));
        Lie(_people, new(Right, ListTop, RightWide, 1080 - ListTop - 10));
        Lie(new SignButton(kit, "cross", Line.Of("kit/close"), closes, 50), new(Right + RightWide - 50, Top, 50, 50));
        AddChild(_bar);
    }

    internal void Pick(int at) => Pick(_shown[at].Card.Relic);

    public override void _Ready()
    {
        Resized += Lay;
        Lay();
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (_playing.Game() is not { } game) return;
        Seq<RelicSheetView> all = game.RelicsPage();
        if (all == _all) return;
        _all = all;
        if (all.All(relic => relic.Card.Relic != _relic)) _relic = all.FirstOrDefault()?.Card.Relic;
        ShowRelics();
        ShowRelic();
    }

    public bool StepBack()
    {
        if (_who is null) return false;
        Pick(_who.Value);
        return true;
    }

    private void Pick(Id<Relic> relic)
    {
        if (relic == _relic) return;
        _relic = relic;
        _list.Show(_shown.Count);
        ShowRelic();
    }

    /// <summary>Pressed again, nobody is picked any more.</summary>
    private void Pick(Id<Unit> who)
    {
        _who = who == _who ? null : who;
        ShowRelics();
        _list.ScrollTo(0);
        _people.Show(_seen.Count);
    }

    private void ShowRelics()
    {
        if (_all is not { } all || _playing.Game() is not { } game) return;
        IEnumerable<RelicSheetView> shown = all.Where(relic => !_free.IsOn || relic.Card.Holder is null);
        _shown = (_who is { } who ? shown.OrderByDescending(relic => game.SuitsBy(relic.Card.Relic, who)) : shown).ToSeq();
        _list.Show(_shown.Count);
    }

    private void ShowRelic()
    {
        RelicSheetView? relic = _all?.FirstOrDefault(one => one.Card.Relic == _relic);
        (_sheet.Visible, _empty.Visible) = (relic is not null, relic is null);
        if (relic is not null) _sheet.Show(relic);
        // To ask for everybody takes its time.
        _kit.Turns.Forget(this);
        _kit.Turns.Take(this, () =>
        {
            _wearers = relic is not null && _playing.Game() is { } game ? game.WearersFor(relic.Card.Relic) : [];
            ShowPeople();
        });
    }

    private void ShowPeople()
    {
        Dictionary<Id<Unit>, WearerView> by = _wearers.ToDictionary(one => one.Who.Unit);
        Seq<PersonView> people = _wearers.Select(one => one.Who).ToSeq().By(_by);
        _seen = people.Select(person => by[person.Unit]).ToSeq();
        // Who gains most first: that is how they come.
        if (_by.Sort.Kind == SortKind.Gain) _seen = _seen.OrderByDescending(one => one.Gain).ToSeq();
        _picker.Show(_by, isCards: false, _seen.Count, _wearers.Count);
        _people.Show(_seen.Count);
    }

    private void Give(WearerView to)
    {
        if (to.HasIt) _playing.Does(_all!.First(one => one.Card.Relic == _relic).TakesOff!);
        else if (to.Gives is { } gives) _playing.Does(gives);
    }

    private void Sell(RelicSheetView relic) => Dialog.Ask(_kit, _open, new(Line.Of("inventory/sell-title", ("item", relic.Card.Name)), Line.Of("inventory/sell-says", ("gold", relic.Price)), Line.Of("inventory/sell"))
    {
        Stays = Line.Of("inventory/sell-keep"),
        Picture = new PictureBox(_kit, "relics/" + relic.Card.Thing),
    }, () => _playing.Does(relic.Sells));

    private void Lay() => (_bar.Position, _bar.Size) = (Vector2.Zero, new(Size.X, TopBar.High));

    private void Lie(Control part, Rect2 where)
    {
        AddChild(part);
        (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, where.Position, where.Size);
    }
}
