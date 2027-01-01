using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page;

/// <summary>A small name plate at the top of each room. It stays the same size however near the camera is, and goes when a room is too small for it.</summary>
internal sealed partial class RoomNames : Control
{
    private const float High = 24, SmallestRoom = 150;
    private readonly FortStage _stage;
    private readonly List<(Words Name, Vector2 Top)> _names = [];
    private Seq<(Spot, Line?)> _plates = [];

    public RoomNames(FortStage stage)
    {
        (_stage, MouseFilter) = (stage, MouseFilterEnum.Ignore);
        stage.Moved += Follow;
    }

    public void Show(KitTools kit, Seq<RoomView> rooms)
    {
        Seq<(Spot, Line?)> plates = rooms.Select(room => (room.Where, room.Name)).ToSeq();
        if (_plates == plates) return;
        _plates = plates;
        foreach ((Words name, _) in _names) name.QueueFree();
        _names.Clear();
        foreach (RoomView room in rooms)
        {
            if (room.Name is not { } called) continue;
            Words name = new(kit, called, TextSize.Small, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true };
            _names.Add((name, new((room.Where.Column + .5f) * FortLayout.Column, FortLayout.FloorOf(room.Where.Floor) - FortLayout.RoomHigh)));
            AddChild(name);
        }
        Follow();
    }

    public override void _Draw()
    {
        foreach ((Words name, _) in _names.Where(one => one.Name.Visible))
            DrawRect(new Rect2(name.Position, name.Size).GrowIndividual(6, 0, 6, 0), Colours.Shade with { A = .7f });
    }

    private void Follow()
    {
        float room = FortLayout.RoomWide * _stage.Scaling;
        foreach ((Words name, Vector2 top) in _names)
        {
            name.Visible = room >= SmallestRoom;
            float wide = Math.Min(room - 24, Words.WidthOf(name.Text, TextSize.Small, Weight.Bold));
            (name.Size, name.Position) = (new(wide, High), (_stage.OnPage(top) + new Vector2(-wide / 2, 3)).Round());
        }
        QueueRedraw();
    }
}
