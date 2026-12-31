using System.Security.Cryptography;

namespace Misfits.Builds;

/// <summary>A file of a build, cut into pieces with a sum each: of a great pack that grew a little, only the new pieces are fetched.</summary>
public sealed record BuildFile(string Path, long Length, IReadOnlyList<string> Pieces)
{
    public const int PieceLength = 4 * 1024 * 1024;

    public static string Sum(ReadOnlySpan<byte> bytes) => Convert.ToHexStringLower(SHA256.HashData(bytes));

    public static long PlaceOf(int piece) => (long)piece * PieceLength;

    public int LengthOf(int piece) => (int)Math.Min(PieceLength, Length - PlaceOf(piece));

    public bool HasSameContentAs(BuildFile other) => Length == other.Length && Pieces.SequenceEqual(other.Pieces);

    internal static BuildFile Of(string folder, string file)
    {
        using var stream = File.OpenRead(file);
        var pieces = new List<string>();
        var bytes = new byte[PieceLength];
        for (int read; (read = stream.ReadAtLeast(bytes, PieceLength, throwOnEndOfStream: false)) > 0;)
            pieces.Add(Sum(bytes.AsSpan(0, read)));
        return new(System.IO.Path.GetRelativePath(folder, file).Replace('\\', '/'), stream.Length, pieces);
    }
}
