using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>
/// A land that is one ground to the horizon: every row of it moves by its own depth, and what stands on it (trees, hedges, rocks, islands) moves with the row
/// it stands on (docs/design/land-and-sky.md, "One ground to the horizon").
/// </summary>
internal sealed partial class GroundPicture : Node2D
{
    private const int Rows = 48;
    private readonly GroundRows _rows;
    private readonly Cutout[] _standing;
    private readonly Picture _ground, _cutouts;
    private readonly float _high, _unit;
    private LandPlace _place;

    /// <param name="ground">Keys of pictures.</param>
    public GroundPicture(PictureLoader pictures, string ground, string cutouts, IEnumerable<Cutout> standing, GroundRows rows)
    {
        (_rows, _standing, TextureFilter) = (rows, [.. standing], TextureFilterEnum.Linear);
        (_ground, _cutouts) = (pictures.Show(ground, .01f), pictures.Show(cutouts, .01f));
        // Both are drawn at the same size; the land's own units are others.
        _unit = LandPlace.Wide / _ground.Size.X;
        _high = _ground.Size.Y * _unit;
        foreach (Picture one in new[] { _ground, _cutouts }) one.Changed += QueueRedraw;
    }

    public void Look(LandPlace place, float sharpness)
    {
        if (place == _place) return;
        _place = place;
        foreach (Picture one in new[] { _ground, _cutouts }) one.Drawn = place.ScaleOf(GroundRows.Slope) * _unit * sharpness;
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_ground.Texture is { } ground) Ground(ground);
        if (_cutouts.Texture is not { } cutouts) return;
        foreach (Cutout one in _standing)
        {
            float share = one.IsOnASlope ? GroundRows.Slope : _rows.ShareOf(one.Foot);
            Vector2 corner = _place.Put(new Vector2(LandPlace.Left, LandPlace.Top) + one.At, share);
            DrawTextureRectRegion(cutouts, new(corner, one.From.Size * _unit * _place.ScaleOf(share)), _cutouts.Piece(one.From), LandPicture.LightOf(share));
        }
    }

    public override void _ExitTree()
    {
        foreach (Picture one in new[] { _ground, _cutouts })
        {
            one.Changed -= QueueRedraw;
            one.Dispose();
        }
    }

    private void Ground(Texture2D ground)
    {
        List<Vector2> knots = [], places = [];
        List<Color> lights = [];
        List<int> cells = [];
        for (int row = 0; row <= Rows; row++)
        {
            float down = (float)row / Rows, share = _rows.ShareOf(down * _high);
            foreach (int side in new[] { 0, 1 })
            {
                knots.Add(_place.Put(new(LandPlace.Left + side * LandPlace.Wide, LandPlace.Top + down * _high), share));
                places.Add(new(side, down));
                lights.Add(LandPicture.LightOf(share));
            }
            if (row == Rows) continue;
            int first = row * 2;
            cells.AddRange([first, first + 1, first + 2, first + 1, first + 3, first + 2]);
        }
        RenderingServer.CanvasItemAddTriangleArray(GetCanvasItem(), cells.ToArray(), knots.ToArray(), lights.ToArray(), places.ToArray(), texture: ground.GetRid());
    }
}
