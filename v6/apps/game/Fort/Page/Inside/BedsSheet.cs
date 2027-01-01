using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Who lives in the Dormitory or the Prison: a card a bed with their Morale or Terror, whoever has none, and the beds that are free.</summary>
internal sealed partial class BedsSheet : InsideSheet
{
    private const float Head = 54;
    private readonly KitTools _kit;
    private BedsView? _laid;
    private InsideView? _view;
    private int _first;

    public BedsSheet(KitTools kit)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) { _laid = null; Show(view); } };
    }

    public override void Show(InsideView view)
    {
        if (_view?.Building != view.Building) _first = 0;
        _view = view;
        if (Size.X <= 0 || _laid == view.Beds || view.Beds is not { } beds) return;
        _laid = beds;
        foreach (Node old in GetChildren()) old.QueueFree();
        Put(new Icon(_kit, "needs/room", null), new(0, 2, 46, 46));
        Put(new Words(_kit, Line.Of("fort-page/inside/beds-taken", ("taken", Amount.Of(beds.Who.Count)), ("beds", Amount.Of(beds.Beds))), TextSize.Strong, Weight.Heavy) { Ink = beds.Without.Count > 0 ? Colours.Bad : Colours.Ink, GivesWay = true }, new(56, 4, Size.X - 56, 42));

        // Who has none comes first: that is what has to be seen.
        int all = beds.Without.Count + Math.Max(beds.Beds, beds.Who.Count);
        Paged.Lay(_kit, this, all, UnitCard.Whole, new(0, Head, Size.X, Size.Y - Head), _first, Turn, at =>
        {
            if (at >= beds.Without.Count + beds.Who.Count) return new FreeBed(_kit);
            bool hasNone = at < beds.Without.Count;
            UnitCard card = new(_kit, new(SortKind.Spirits), hasNone ? beds.Without[at] : beds.Who[at - beds.Without.Count], () => { });
            if (hasNone) card.AddChild(new Without { Size = UnitCard.Whole });
            return card;
        });
    }

    private void Turn(int first)
    {
        (_first, _laid) = (first, null);
        Show(_view!);
    }

    private void Put(Control part, Rect2 where)
    {
        if (part is not UnitCard) part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        Lie(part, where);
    }

    private sealed partial class FreeBed : Control
    {
        public FreeBed(KitTools kit)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            AddChild(new Icon(kit, "needs/room", null) { CustomMinimumSize = Vector2.Zero, Position = (UnitCard.Whole - new Vector2(56, 56)) / 2, Size = new(56, 56), IsGrey = true });
        }

        public override void _Draw()
        {
            DrawRect(new Rect2(Vector2.Zero, Size).Grow(-2), Colours.Card with { A = .5f });
            Dashed.Draw(this, new Rect2(Vector2.Zero, Size).Grow(-3), Colours.Faint, 2.5f);
        }
    }

    /// <summary>The red dashes round somebody who has no bed.</summary>
    private sealed partial class Without : Control
    {
        public Without() => MouseFilter = MouseFilterEnum.Ignore;
        public override void _Draw() => Dashed.Draw(this, new Rect2(Vector2.Zero, Size).Grow(1), Colours.Bad, 4);
    }
}
