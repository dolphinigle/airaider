namespace Misfits.Builds;

/// <summary>A path that came over the network, put into a folder and never let out of it.</summary>
public static class PathInside
{
    public static string Of(string folder, string path)
    {
        var root = Path.GetFullPath(folder) + Path.DirectorySeparatorChar;
        var full = Path.GetFullPath(Path.Combine(root, path));
        return full.StartsWith(root, StringComparison.Ordinal) && full.Length > root.Length
            ? full
            : throw new UnauthorizedAccessException($"\"{path}\" leads out of its folder.");
    }
}
