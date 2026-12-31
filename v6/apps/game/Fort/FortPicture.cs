using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>
/// The fort in its land, drawn from its pieces, back to front. It is built when the fort changes; when only the camera moves, its layers are moved and
/// nothing is drawn anew.
/// </summary>
internal sealed partial class FortPicture : Node2D
{
    private readonly List<ISeen> _seen = [];
    private readonly Node2D _fort = new();
    private readonly LandPicture _land;
    private readonly SkyPicture _sky;

    public FortPicture(PictureLoader pictures, Tables tables, FortDrawing drawing, Walks walks)
    {
        Layout = drawing.Layout;
        AddChild(_sky = new(pictures, tables, drawing.View.Season));
        AddChild(_land = new(pictures, tables, drawing.View, Layout.Middle));
        AddChild(_fort);
        foreach (CanvasItem layer in drawing.Layers.Select(made => made(pictures)))
        {
            _fort.AddChild(layer);
            if (layer is ISeen seen) _seen.Add(seen);
            if (layer is FortPeople people) (People = people).Live(walks);
        }
    }

    public FortLayout Layout { get; }
    public FortPeople? People { get; }
    public Rect2 Painted => _land.Painted;

    /// <param name="sharpness">How many points of the player's screen one of the page has.</param>
    public void Look(FortCamera camera, Vector2 page, float sharpness)
    {
        _sky.Look(page, sharpness);
        _land.Look(camera, page, sharpness);
        _fort.Scale = new(camera.Scale, camera.Scale);
        _fort.Position = camera.OnPage(Vector2.Zero, page);
        Rect2 view = camera.View(page);
        foreach (ISeen layer in _seen) layer.Look(view, camera.Scale * sharpness);
    }
}
