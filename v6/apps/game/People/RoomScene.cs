using Godot;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Season = Misfits.Game.Fort.Season;

namespace Misfits.Game.People;

/// <summary>Somebody in the room they work in. Nothing is drawn for it: the room and the figure are those of the fort.</summary>
internal sealed partial class RoomScene : Control
{
    // The room is a little higher than its place, so that the ceiling is left out; whoever is 198 cm tall fills four fifths.
    private const float RoomHigh = 1.16f, RoomShape = 2, PersonHigh = .78f, Tall = 198, Ground = .925f;
    private static readonly Color Dimmer = new(.74f, .71f, .7f);
    private static readonly GradientTexture2D Sky = new() { Width = 8, Height = 64, FillFrom = new(0, 0), FillTo = new(0, 1), Gradient = new() { Colors = [new(.43f, .52f, .58f), new(.72f, .72f, .66f)], Offsets = [0, 1] } };
    private readonly KitTools _kit;
    private readonly PictureBox _room;
    private readonly Figure _who;
    private PersonView? _shown;

    public RoomScene(KitTools kit)
    {
        (_kit, ClipContents, MouseFilter) = (kit, true, MouseFilterEnum.Ignore);
        // Darker than in the fort: the figure is what counts here.
        _room = new(kit, "fort/rooms/common-room-t1", fills: true) { Modulate = Dimmer };
        _who = new(kit);
        // An open building has the sky behind it.
        TextureRect sky = new() { Texture = Sky, ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, MouseFilter = MouseFilterEnum.Ignore };
        sky.SetAnchorsPreset(LayoutPreset.FullRect);
        AddChild(sky);
        AddChild(_room);
        AddChild(_who);
        Resized += Place;
    }

    public void Show(PersonView person)
    {
        _shown = person;
        _room.Key = new RoomPictures(_kit.Tables).Of(person.Scene.Building.Name, person.Scene.Tier, isBelow: person.Standing == Units.Standing.Captive, Enum.Parse<Season>(person.Scene.Season.Name, ignoreCase: true)).Key;
        Place();
    }

    private void Place()
    {
        if (_shown is not { } person || Size.Y <= 0) return;
        float high = Size.Y * RoomHigh;
        (_room.Size, _room.Position) = (new(high * RoomShape, high), new((Size.X - high * RoomShape) / 2, Size.Y - high));
        _who.Show(new(person.Look.Name, PoseOf(person)), person.Unit.Number, Size.Y * PersonHigh / Tall, new(Size.X / 2, Size.Y * Ground));
    }

    // At work, or resting; of the captives two in three are sad (E-0777).
    private static string PoseOf(PersonView person) => person.Standing switch
    {
        Units.Standing.Captive => person.Unit.Number % 3 == 0 ? "idle" : "sad",
        _ when person.Place is not null => "work",
        _ => "rest",
    };
}
