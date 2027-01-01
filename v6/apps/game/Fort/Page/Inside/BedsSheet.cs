using Godot;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Who lives in the Dormitory: a card a bed, whoever has none, and the beds that are free.</summary>
internal sealed partial class BedsSheet : InsideSheet
{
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
        Lodgers.Lay(_kit, this, beds, new(Vector2.Zero, Size), _first, Turn);
    }

    private void Turn(int first)
    {
        (_first, _laid) = (first, null);
        Show(_view!);
    }
}
