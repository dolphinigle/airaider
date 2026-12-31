using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>A layer that keeps only what the camera sees.</summary>
internal interface ISeen
{
    /// <param name="scale">How many points of the player's screen a unit has.</param>
    void Look(Rect2 view, float scale);
}

/// <summary>
/// Pictures laid down one after the other with one shader. It holds only those in sight, and draws anew only when others come into sight or a sharper copy
/// is there: moving the camera alone draws nothing anew.
/// </summary>
internal sealed partial class Pass : Node2D, ISeen
{
    private readonly PictureLoader _pictures;
    private readonly IReadOnlyList<Stroke> _strokes;
    private readonly Dictionary<string, (Picture Picture, float Wide)> _held = [];
    private readonly bool[] _isSeen;

    public Pass(PictureLoader pictures, IEnumerable<Stroke> strokes, Material? material)
    {
        (_pictures, _strokes, Material) = (pictures, [.. strokes], material);
        _isSeen = new bool[_strokes.Count];
        TextureFilter = TextureFilterEnum.Linear;
    }

    public void Look(Rect2 view, float scale)
    {
        bool isOther = false;
        HashSet<string> wanted = [];
        for (int at = 0; at < _strokes.Count; at++)
        {
            bool isSeen = _strokes[at].Seen.Intersects(view);
            isOther |= isSeen != _isSeen[at];
            _isSeen[at] = isSeen;
            if (isSeen && wanted.Add(_strokes[at].Key)) Hold(_strokes[at], scale);
        }
        foreach (string gone in _held.Keys.Where(key => !wanted.Contains(key)).ToList()) LetGo(gone);
        if (isOther) QueueRedraw();
    }

    public override void _Draw()
    {
        for (int at = 0; at < _strokes.Count; at++)
            if (_isSeen[at] && _held[_strokes[at].Key].Picture is { Texture: not null } picture) Lay(_strokes[at], picture);
    }

    public override void _ExitTree()
    {
        foreach (string key in _held.Keys.ToList()) LetGo(key);
    }

    private void Lay(Stroke stroke, Picture picture)
    {
        Rect2 seen = stroke.Seen;
        if (!seen.HasArea()) return;
        Rect2 whole = stroke.From ?? new(Vector2.Zero, picture.Size);
        Vector2 each = whole.Size / stroke.Box.Size, corner = seen.Position - stroke.Box.Position;
        if (stroke.IsFlipped) corner.X = stroke.Box.End.X - seen.End.X;
        Rect2 from = picture.Piece(new(whole.Position + corner * each, seen.Size * each));
        // A negative width mirrors it; its corner stays where it is.
        DrawTextureRectRegion(picture.Texture!, stroke.IsFlipped ? new(seen.Position, new(-seen.Size.X, seen.Size.Y)) : seen, from, stroke.Ink);
    }

    private void Hold(Stroke stroke, float scale)
    {
        if (!_held.TryGetValue(stroke.Key, out (Picture Picture, float Wide) held))
        {
            Picture picture = _pictures.Show(stroke.Key, scale);
            picture.Changed += QueueRedraw;
            held = _held[stroke.Key] = (picture, (stroke.From?.Size.X ?? picture.Size.X) / stroke.Box.Size.X);
        }
        held.Picture.Drawn = scale / held.Wide;
    }

    private void LetGo(string key)
    {
        _held[key].Picture.Changed -= QueueRedraw;
        _held[key].Picture.Dispose();
        _held.Remove(key);
    }
}
