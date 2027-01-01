using Misfits.Game.Pictures;

namespace Misfits.Game.Playback.Checks;

/// <summary>The painted pieces of a check (assets quest-ui/check, E-0794): tongues of fire, bursts, splinters. Held as long as its scene is there.</summary>
internal sealed class CheckPieces(PictureLoader pictures, float sharpness) : IDisposable
{
    public static IEnumerable<string> All => [.. Names("flames", 8), .. Names("burst", 4), .. Names("bit", 8)];

    public IReadOnlyList<Picture> Flames { get; } = Shown(pictures, "flames", 8, .4f * sharpness);
    public IReadOnlyList<Picture> Bursts { get; } = Shown(pictures, "burst", 4, sharpness);
    public IReadOnlyList<Picture> Chips { get; } = Shown(pictures, "bit", 8, .4f * sharpness);

    private static IEnumerable<string> Names(string kind, int many) => Enumerable.Range(1, many).Select(number => $"quest-ui/check/{kind}-{number}");
    private static Picture[] Shown(PictureLoader pictures, string kind, int many, float large) => [.. Names(kind, many).Select(key => pictures.Show(key, large))];

    public void Dispose()
    {
        foreach (Picture one in Flames.Concat(Bursts).Concat(Chips)) one.Dispose();
    }
}
