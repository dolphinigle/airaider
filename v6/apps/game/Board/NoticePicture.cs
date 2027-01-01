using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>Who waits in the last fight, where they wait. It stands still.</summary>
internal sealed partial class NoticePicture : Control
{
    private const float Floor = .945f, TallPerson = .62f, PersonTall = 175;
    // Its leader in the middle and before the others.
    private static readonly float[] Along = [.5f, .24f, .77f, .9f];

    /// <param name="along">Where each of them stands, as shares of the width. None: in the middle.</param>
    public NoticePicture(KitTools kit, RoomOnNotice where, Seq<Key<Fight.Enemy>> foes, Key<Season> season, Vector2 size, float sharpness, float[]? along = null)
    {
        float[] places = along ?? Along;
        (ClipContents, MouseFilter, Size, CustomMinimumSize) = (true, MouseFilterEnum.Ignore, size, size);
        SkyPicture sky = new(kit.Pictures, kit.Tables, season);
        sky.Look(size, sharpness);
        AddChild(sky);
        AddChild(new PictureBox(kit, RoomOf(kit, where, season), fills: true) { Size = size });
        foreach ((int number, Key<Fight.Enemy> drawn) in foes.Take(places.Length).Index().Reverse())
            AddChild(new Actor(kit, $"enemies/{drawn.Name}", number, size.Y * TallPerson / PersonTall, looksLeft: true, sharpness) { Position = new(size.X * places[number], size.Y * Floor), ProcessMode = ProcessModeEnum.Disabled });
    }

    internal static string RoomOf(KitTools kit, RoomOnNotice room, Key<Season> season) => room.Building is var (kind, tier) ? new RoomPictures(kit.Tables).Of(kind, tier, isBelow: false, season).Key : $"rooms/{room.Picture}";
}
