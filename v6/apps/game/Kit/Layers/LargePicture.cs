using Godot;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

/// <summary>One picture as large as the screen allows, whole and with nobody before it, on a dark ground (D-1103 point 4692). A click or Escape leads back.</summary>
internal sealed partial class LargePicture : Control
{
    private const float Edge = 24;
    private readonly PictureBox _picture;

    private LargePicture(KitTools kit, string picture, Action closes)
    {
        MouseDefaultCursorShape = CursorShape.PointingHand;
        AddChild(_picture = new(kit, picture));
        GuiInput += happened =>
        {
            if (happened is not InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.Left or MouseButton.Right }) return;
            AcceptEvent();
            closes();
        };
        Resized += Place;
    }

    /// <param name="picture">Its name among all pictures.</param>
    public static void Open(KitTools kit, OpenThings open, string picture) =>
        open.Open(new LargePicture(kit, picture, open.CloseTop) { CustomMinimumSize = open.Size }, Layer.Popup);

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Dark);

    private void Place() => (_picture.Position, _picture.Size) = (new(Edge, Edge), Size - new Vector2(2 * Edge, 2 * Edge));
}
