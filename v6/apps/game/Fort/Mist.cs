using Godot;

namespace Misfits.Game.Fort;

/// <summary>The air before one layer of the land: it begins thin, is thickest at its foot and stays so below (land-and-sky.md, "The layers, back to front").</summary>
internal sealed partial class Mist : Node2D
{
    private const float Thickest = .6f;
    private readonly GradientTexture2D _rises;
    private readonly float _foot, _high;
    private Vector2 _page;

    /// <param name="foot">Where on the page the land was laid out for it is thickest.</param>
    public Mist(Color colour, float foot, float high)
    {
        (_foot, _high) = (foot, high);
        _rises = new() { Gradient = new() { Colors = [colour with { A = 0 }, colour], Offsets = [0, Thickest] }, FillFrom = Vector2.Zero, FillTo = Vector2.Down, Width = 4, Height = 128 };
    }

    /// <summary>It goes with the layer it lies before.</summary>
    public void Look(LandPlace place, float share, Vector2 page)
    {
        // Going nearer moves it a little: it is air, and doesn't grow.
        const float Nearer = 40;
        Position = new(0, (_foot + (place.Zoom - 1) * Nearer * share) * place.Rest + place.Sunk * share);
        if (_page == page) return;
        _page = page;
        QueueRedraw();
    }

    public override void _Draw()
    {
        float high = _high * _page.X / LandPlace.PageWide;
        DrawTextureRect(_rises, new(0, -high, _page.X, high), false);
        DrawRect(new(0, 0, _page.X, _page.Y * 2), _rises.Gradient.GetColor(1));
    }
}
