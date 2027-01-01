using Godot;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of a building that has none of its own: what it is there for, how its work comes together, and its toggles.</summary>
internal sealed partial class PlainSheet : InsideSheet
{
    private const float AboutHigh = 110;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private InsideView? _view;

    public PlainSheet(KitTools kit, Playing playing)
    {
        (_kit, _playing, MouseFilter) = (kit, playing, MouseFilterEnum.Ignore);
        Resized += () => { if (_view is { } view) Lay(view); };
    }

    public override void Show(InsideView view)
    {
        if (_view == view) return;
        _view = view;
        Lay(view);
    }

    private void Lay(InsideView view)
    {
        if (Size.X <= 0) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        float y = 6;
        // Where nobody can work, it stands in the place of the cards.
        if (view.Seats.Count + view.ForSale.Count > 0) Put(new Words(_kit, view.About, TextSize.Strong) { Wraps = true }, AboutHigh);
        if (view.Sum is { } sum) Put(new SumLine(_kit, sum), TilesPlan.SumHigh);
        if (view.Toggles is null) return;
        Control toggles = new() { MouseFilter = MouseFilterEnum.Ignore };
        Put(toggles, TilesPlan.TogglesHigh);
        ToggleRow.Fill(_kit, toggles, view, does => _playing.Does(does));

        void Put(Control part, float high)
        {
            AddChild(part);
            Lie(part, new(0, y, Size.X, high));
            y += high + 14;
        }
    }
}
