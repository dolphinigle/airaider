using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of the Obedience Classroom: the captives in the order they are trained, each with how far, how long and the price, and the three things to do about it.</summary>
internal sealed partial class ClassroomSheet : InsideSheet
{
    private const float Gap = 10;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Control _head = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly ScrollList _list;
    private InsideView? _view;
    private bool _isOpened;

    public ClassroomSheet(KitTools kit, Playing playing)
    {
        (_kit, _playing, MouseFilter) = (kit, playing, MouseFilterEnum.Ignore);
        _list = new(kit, ObeyingRow.High, () => new ObeyingRow(kit, does => playing.Does(does)), (row, at) => ((ObeyingRow)row).Show(_view!.Classroom!.Captives[at]), Line.Of("fort-page/inside/no-captives"));
        AddChild(_head);
        AddChild(_list);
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
        if (Size.X <= 0 || view.Classroom is not { } room) return;
        foreach (Node old in _head.GetChildren()) old.QueueFree();
        float y = 0;
        if (view.Toggles is not null)
        {
            Control toggles = new() { MouseFilter = MouseFilterEnum.Ignore };
            _head.AddChild(toggles);
            Lie(toggles, new(0, 0, Size.X, TilesPlan.TogglesHigh));
            ToggleRow.Fill(_kit, toggles, view, does => _playing.Does(does));
            y += TilesPlan.TogglesHigh + Gap;
        }
        const float PensWide = 190;
        if (view.Sum is { } sum)
        {
            SumLine line = new(_kit, sum);
            _head.AddChild(line);
            Lie(line, new(0, y, Size.X - PensWide, TilesPlan.SumHigh));
        }
        HBoxContainer pens = new() { MouseFilter = MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.End };
        pens.AddThemeConstantOverride("separation", 9);
        pens.AddChild(new Icon(_kit, Signs.Numbers + "captives-held", Line.Of("fort-page/inside/pens")) { CustomMinimumSize = new(44, 44) });
        pens.AddChild(new Words($"{room.Captives.Count} / {room.Pens}", TextSize.Heading, Weight.Heavy) { Ink = room.Captives.Count >= room.Pens ? Colours.Bad : Colours.Ink });
        _head.AddChild(pens);
        Lie(pens, new(Size.X - PensWide, y, PensWide, TilesPlan.SumHigh));
        y += TilesPlan.SumHigh + Gap;
        Lie(_list, new(0, y, Size.X, Size.Y - y));
        _list.Show(room.Captives.Count);
        if (!_isOpened) RevealLearning(room);
    }

    /// <summary>Who still learns is what one comes for; those who obey stand above them, and can be many.</summary>
    private void RevealLearning(ClassroomView room)
    {
        const int AtLeast = 6;
        _isOpened = true;
        int first = room.Captives.Index().FirstOrDefault(one => !one.Item.IsTrained) is { Item: not null, Index: var at } ? at : 0;
        if (first > 0) _list.Reveal(Math.Min(first + AtLeast, room.Captives.Count) - 1);
    }
}
