using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The Reliquary's sheet: how strong it makes every relic, and who wears one.</summary>
internal sealed partial class ReliquarySheet : InsideSheet
{
    private const float ButtonHigh = 60, Head = 100;
    private readonly KitTools _kit;
    private readonly Action<Goes> _goes;
    private InsideView? _view;
    private ReliquaryView? _laid;
    private int _first;

    public ReliquarySheet(KitTools kit, Action<Goes> goes)
    {
        (_kit, _goes, MouseFilter) = (kit, goes, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) { _laid = null; Show(view); } };
    }

    public override void Show(InsideView view)
    {
        _view = view;
        if (Size.X <= 0 || _laid == view.Relics) return;
        ReliquaryView relics = _laid = view.Relics!;
        foreach (Node old in GetChildren()) old.QueueFree();
        Put(new Words(_kit, Line.Of("fort-page/inside/relic-strength", ("share", relics.Strength)), TextSize.Heading, Weight.Heavy) { GivesWay = true }, new(0, 2, Size.X, 48));
        Line? says = relics.Loose > 0 ? Line.Of("fort-page/inside/loose", ("many", Amount.Of(relics.Loose))) : relics.Worn.Count == 0 ? Line.Of("fort-page/inside/none-worn") : null;
        if (says is not null) Put(new Words(_kit, says, TextSize.Plain, Weight.Bold) { Ink = Colours.Faint, GivesWay = true }, new(0, 52, Size.X, 34));
        RelicGrid.Lay(_kit, this, relics.Worn, new(0, Head, Size.X, Size.Y - Head - ButtonHigh - 12), _first, first => { (_first, _laid) = (first, null); Show(_view!); }, _ => _goes(Goes.Relics));
        Put(new WordButton(_kit, Line.Of("fort-page/inside/relics"), () => _goes(Goes.Relics), Deed.Main, icon: "menus-and-layers/relics"), new(0, Size.Y - ButtonHigh, Size.X, ButtonHigh));
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        Lie(part, where);
    }
}
