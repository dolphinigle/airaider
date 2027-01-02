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
    private readonly PictureLoader _pictures;
    private readonly FortDrawing _drawing;

    public FortPicture(PictureLoader pictures, Tables tables, FortDrawing drawing)
    {
        (_pictures, _drawing, Layout) = (pictures, drawing, drawing.Layout);
        AddChild(_sky = new(pictures, tables, drawing.View.Season));
        AddChild(_land = new(pictures, tables, drawing.View.Land, drawing.View.Season.Name, Layout.GateAt));
        AddChild(_fort);
    }

    /// <summary>Its layers, one after the other: with everybody in it, a large fort is too much for one picture.</summary>
    /// <param name="look">Where the camera is when they are made. None: it is told afterwards.</param>
    public IEnumerable<Action> Pieces(Walks walks, (FortCamera Camera, Vector2 Page, float Sharpness)? look)
    {
        if (look is var (camera, page, sharpness)) yield return () => LookAtLand(camera, page, sharpness);
        foreach (Func<PictureLoader, CanvasItem> make in _drawing.Layers)
        {
            CanvasItem? layer = null;
            yield return () =>
            {
                _fort.AddChild(layer = make(_pictures));
                if (layer is ISeen seen) _seen.Add(seen);
                if (layer is FortPeople people) People = people;
            };
            if (look is var (from, over, points)) yield return () => { if (layer is ISeen seen) seen.Look(from.View(over), from.Scale * points); };
        }
        for (int time = 0; time < FortPeople.TimesFor(Layout); time++) yield return () => People!.Come();
        yield return () =>
        {
            People?.Live(walks);
            IsWhole = true;
        };
    }

    /// <summary>All of its layers are there.</summary>
    public bool IsWhole { get; private set; }

    public FortLayout Layout { get; }
    public FortPeople? People { get; private set; }
    public Rect2 Painted => _land.Painted;

    /// <param name="sharpness">How many points of the player's screen one of the page has.</param>
    public void Look(FortCamera camera, Vector2 page, float sharpness)
    {
        LookAtLand(camera, page, sharpness);
        Rect2 view = camera.View(page);
        foreach (ISeen layer in _seen) layer.Look(view, camera.Scale * sharpness);
    }

    private void LookAtLand(FortCamera camera, Vector2 page, float sharpness)
    {
        _sky.Look(page, sharpness);
        _land.Look(camera, page, sharpness);
        _fort.Scale = new(camera.Scale, camera.Scale);
        _fort.Position = camera.OnPage(Vector2.Zero, page);
    }
}
