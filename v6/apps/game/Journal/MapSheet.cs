using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Map;
using Misfits.Views;

namespace Misfits.Game.Journal;

/// <summary>The world over both pages, only to look around: the wheel and the two buttons bring it nearer, and it is dragged (docs/design/world-map.md).</summary>
internal sealed partial class MapSheet : Control
{
    private static readonly float[] Nearer = [1, 1.5f, 2.2f, 3.2f];
    private const float Button = 56;
    private readonly KitTools _kit;
    private readonly Seq<CountryOnMap> _countries;
    private CountryMap? _map;
    private int _near;

    public MapSheet(KitTools kit, Seq<CountryOnMap> countries, Vector2 size)
    {
        (_kit, _countries, Size, ClipContents, MouseDefaultCursorShape) = (kit, countries, size, true, CursorShape.Move);
        AddChild(new SignButton(kit, "plus", Line.Of("journal/nearer"), () => Go(1, Size / 2), Button) { Position = new(14, size.Y - 2 * Button - 24), Size = new(Button, Button) });
        AddChild(new SignButton(kit, "minus", Line.Of("journal/farther"), () => Go(-1, Size / 2), Button) { Position = new(14, size.Y - Button - 14), Size = new(Button, Button) });
        Lay(0, size / 2, size / 2);
    }

    public override void _GuiInput(InputEvent happened)
    {
        switch (happened)
        {
            case InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.WheelUp } up: Go(1, up.Position); break;
            case InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.WheelDown } down: Go(-1, down.Position); break;
            case InputEventMouseMotion { ButtonMask: MouseButtonMask.Left } drag: Put(_map!.Position + drag.Relative); break;
            default: return;
        }
        AcceptEvent();
    }

    /// <summary>What lies at this point stays there.</summary>
    private void Go(int steps, Vector2 at)
    {
        int near = Math.Clamp(_near + steps, 0, Nearer.Length - 1);
        if (near != _near) Lay(near, (at - _map!.Position) / _map.Size * Size, at);
    }

    /// <param name="point">Of the whole map, as if it were as large as this sheet.</param>
    private void Lay(int near, Vector2 point, Vector2 at)
    {
        _near = near;
        _map?.QueueFree();
        // As large as the sheet at least, whichever side is the tighter.
        float wide = Math.Max(Size.X, Size.Y * MapPaths.GridWide / MapPaths.GridHigh) * Nearer[near];
        _map = new(_kit, _countries, wide);
        AddChild(_map);
        MoveChild(_map, 0);
        Put(at - point / Size * _map.Size);
    }

    private void Put(Vector2 place) => _map!.Position = place.Clamp(Size - _map.Size, Vector2.Zero).Round();
}
