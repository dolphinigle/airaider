namespace Misfits.Game.Pictures;

/// <summary>Pictures that will be wanted soon, in the order in which they will be. Held until they are, or no longer will be.</summary>
public sealed class Ahead : IDisposable
{
    private readonly PictureLoader _pictures;

    internal Ahead(PictureLoader pictures, IReadOnlyDictionary<Copy, long> copies) => (_pictures, Copies) = (pictures, copies);

    /// <summary>With the bytes each will take.</summary>
    internal IReadOnlyDictionary<Copy, long> Copies { get; }

    /// <summary>How many aren't open yet.</summary>
    public int Missing => Copies.Keys.Count(copy => !_pictures.IsOpen(copy));

    public void Dispose() => _pictures.LetGo(this);
}
