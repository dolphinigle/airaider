using Misfits.Builds;

namespace Misfits.Starter;

/// <summary>Brings one build here: only the pieces that no build on this PC has, each one checked.</summary>
/// <param name="room">How many bytes are free where the builds lie.</param>
internal sealed class Fetch(HomePc home, InstalledBuilds here, Func<long> room, Action<long, long> tell)
{
    /// <summary>What stays free for the game's saves and for Windows itself.</summary>
    public const long Spare = 2_000_000_000;

    private readonly IReadOnlyList<Build> before = here.All;
    private long fetched, toFetch;

    public async Task Run(Build build)
    {
        var missing = build.Files.Where(file => here.Has(before, file) is null).ToList();
        // A file that changed is written anew, also the pieces a build before has. What a broken fetch left counts as there.
        var needed = missing.Sum(file => file.Length - Math.Min(file.Length, LengthHere(file))) + Spare;
        if (room() is var free && free < needed) throw new NoRoomException(needed, free);
        toFetch = missing.Sum(file => file.Pieces.Select((sum, piece) => Older(file, piece) is null ? file.LengthOf(piece) : 0L).Sum());
        foreach (var file in missing) await Bring(build.Version, file);
        here.Add(build);
    }

    private async Task Bring(string version, BuildFile file)
    {
        var path = PathInside.Of(here.Fetching, file.Path);
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        await using var to = new FileStream(path, FileMode.OpenOrCreate, FileAccess.ReadWrite);
        for (var piece = 0; piece < file.Pieces.Count; piece++)
        {
            if (Read(to, file, piece) is not null) // from a fetch that was broken off
            {
                if (Older(file, piece) is null) tell(fetched += file.LengthOf(piece), toFetch);
                continue;
            }
            var bytes = FromBefore(file, piece) ?? await FromHome(version, file, piece);
            to.Position = BuildFile.PlaceOf(piece);
            await to.WriteAsync(bytes);
        }
        to.SetLength(file.Length);
    }

    private async Task<byte[]> FromHome(string version, BuildFile file, int piece)
    {
        var bytes = await home.Piece(version, file, piece);
        if (BuildFile.Sum(bytes) != file.Pieces[piece]) throw new InvalidDataException($"{file.Path} arrived damaged.");
        tell(fetched += bytes.Length, toFetch);
        return bytes;
    }

    private long LengthHere(BuildFile file) =>
        new FileInfo(PathInside.Of(here.Fetching, file.Path)) is { Exists: true } there ? there.Length : 0;

    private byte[]? FromBefore(BuildFile file, int piece)
    {
        if (Older(file, piece) is not { } older) return null;
        using var from = File.OpenRead(older);
        return Read(from, file, piece);
    }

    /// <summary>The file of a build before that has this piece at the same place.</summary>
    private string? Older(BuildFile file, int piece) => before
        .SelectMany(build => build.Files
            .Where(old => old.Path == file.Path && piece < old.Pieces.Count && old.Pieces[piece] == file.Pieces[piece])
            .Select(old => here.FileOf(build, old)))
        .FirstOrDefault();

    /// <summary>A piece as it lies in a file; null when it is not the right one.</summary>
    private static byte[]? Read(FileStream from, BuildFile file, int piece)
    {
        var bytes = new byte[file.LengthOf(piece)];
        from.Position = BuildFile.PlaceOf(piece);
        return from.ReadAtLeast(bytes, bytes.Length, throwOnEndOfStream: false) == bytes.Length && BuildFile.Sum(bytes) == file.Pieces[piece] ? bytes : null;
    }
}
