using Godot;

namespace Misfits.Game.Pictures;

/// <summary>
/// A picture on a screen. It is held from the moment it may be seen until <see cref="Dispose"/>, and fills itself:
/// its size is known at once, <see cref="Texture"/> comes, and gets sharper, with <see cref="Changed"/>.
/// </summary>
public sealed class Picture : IDisposable
{
    private readonly PictureLoader _pictures;
    private float _drawn;
    private float _planned;

    internal Picture(PictureLoader pictures, string key, Vector2I size, float drawn, bool kept)
    {
        (_pictures, Key, Size, _drawn, Kept) = (pictures, key, size, drawn, kept);
        Shrink = Copy.ShrinkFor(drawn);
    }

    /// <summary>Another <see cref="Texture"/> is there.</summary>
    public event Action? Changed;

    public string Key { get; }

    /// <summary>How large the finished picture is, whatever copy of it is open.</summary>
    public Vector2I Size { get; }

    /// <summary>What to draw now; null until the first copy is open.</summary>
    public Texture2D? Texture { get; private set; }

    /// <summary>How large it is drawn on the player's screen: 1 = point for point. To be told whenever that changes.</summary>
    public float Drawn
    {
        get => _drawn;
        set
        {
            _drawn = value;
            if (Copy.ShrinkFor(value) != Copy.ShrinkFor(_planned))
                _pictures.Plan();
        }
    }

    internal bool Kept { get; }

    /// <summary>The copy the limit allows it.</summary>
    internal int Shrink { get; private set; }

    /// <summary>The copy that <see cref="Texture"/> is.</summary>
    internal Copy Shown { get; private set; }

    /// <summary>A piece of the finished picture (a pose on a sheet), as a piece of the copy that is open.</summary>
    public Rect2 Piece(Rect2 of) => Texture is { } open ? new Rect2(of.Position * open.GetSize() / Size, of.Size * open.GetSize() / Size) : of;

    public void Dispose() => _pictures.LetGo(this);

    internal void Allow(int shrink) => (Shrink, _planned) = (shrink, _drawn);

    internal void Show(Copy copy, Texture2D texture)
    {
        if (texture == Texture)
            return;
        (Shown, Texture) = (copy, texture);
        Changed?.Invoke();
    }
}
