using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>Where the quest begins, with the squad on it, each large over their own seat (point 2985: nobody else stands here).</summary>
internal sealed partial class SquadStage : Control
{
    private const float Floor = .945f, Share = .66f, PersonTall = 185;
    private static readonly Vector2 Ring = new(184, 45);
    private readonly KitTools _kit;
    private readonly Figures _figures;
    private readonly SkyPicture _sky;
    private readonly Dictionary<Id<Unit>, Actor> _stand = [];
    private readonly Node2D _people = new(), _rings = new();
    private readonly Dictionary<Id<Unit>, Ornament> _light = [];
    private PictureBox? _room;

    public SquadStage(KitTools kit, Key<Season> season)
    {
        (_kit, _figures, _sky, ClipContents, MouseFilter) = (kit, new(kit.Tables), new(kit.Pictures, kit.Tables, season), true, MouseFilterEnum.Ignore);
        AddChild(_sky);
        AddChild(_rings);
        AddChild(_people);
    }

    /// <param name="along">Where the middle of each seat is, by its place from the front.</param>
    public void Show(SquadSheet sheet, Key<Season> season, Func<int, float> along, float sharpness)
    {
        string room = NoticePicture.RoomOf(_kit, sheet.Notice.Begins, season);
        if (_room?.Key != room)
        {
            _room?.QueueFree();
            _room = new(_kit, room, fills: true) { Size = Size };
            AddChild(_room);
            MoveChild(_room, 1);
        }
        _room.Size = Size;
        _sky.Look(Size, sharpness);
        HashSet<Id<Unit>> gone = [.. _stand.Keys];
        foreach (SquadSeat seat in sheet.Seats.AsEnumerable())
        {
            if (seat.Who is not { } who) continue;
            gone.Remove(who.Unit);
            Vector2 at = new(along(seat.Place), Size.Y * Floor);
            if (!_stand.TryGetValue(who.Unit, out Actor? actor))
            {
                _stand[who.Unit] = actor = new(_kit, $"people/{_figures.DrawnAs(who.Look.Name)}", who.Unit.Number, Size.Y * Share / PersonTall, looksLeft: false, sharpness) { Position = at - new Vector2(60, 0), Modulate = Colors.Transparent };
                _people.AddChild(actor);
                // Light, so it is added to the ground.
                _rings.AddChild(_light[who.Unit] = new(_kit, "seat-ring") { Size = Ring, Dye = new(1, 1, 1, .3f), Material = new CanvasItemMaterial { BlendMode = CanvasItemMaterial.BlendModeEnum.Add } });
                actor.CreateTween().TweenProperty(actor, "modulate", Colors.White, .2);
            }
            actor.Home = at;
            _light[who.Unit].Position = at - Ring / 2;
            // They step into their place.
            if (actor.Position != at) actor.CreateTween().TweenProperty(actor, "position", at, .25).SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.Out);
        }
        foreach (Id<Unit> one in gone)
        {
            _stand[one].QueueFree();
            _stand.Remove(one);
            _light[one].QueueFree();
            _light.Remove(one);
        }
    }
}
