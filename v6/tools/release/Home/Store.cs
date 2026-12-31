using Misfits.Builds;

namespace Misfits.Home;

/// <summary>The folder on this PC with the builds that were put up, the starter, and what the other PCs sent back.</summary>
public sealed class Store(string folder)
{
    private const int Kept = 2; // the newest, and the one before to go back to

    public string Starter => Path.Combine(folder, "starter", "PlayFortMisfits.exe");

    private string Builds => Path.Combine(folder, "builds");

    /// <summary>The list of the newest build for Windows, as it is sent; null when none is up yet.</summary>
    public string? Newest() => Versions().Select(ListOf).FirstOrDefault(File.Exists) is { } list ? File.ReadAllText(list) : null;

    public string FileOf(string version, string path) => PathInside.Of(Path.Combine(PathInside.Of(Builds, version), "windows"), path);

    public string Received(string computer, string path) => PathInside.Of(PathInside.Of(Path.Combine(folder, "from"), computer), path);

    /// <summary>Takes over a folder with "windows" and "linux" in it. The list is written last: with it the build is up.</summary>
    public void Put(string version, string made)
    {
        var home = PathInside.Of(Builds, version);
        if (Directory.Exists(home)) throw new InvalidOperationException($"{version} is up already. Every build has its own number.");
        Directory.CreateDirectory(Builds);
        Directory.Move(made, home);
        var written = ListOf(version) + ".part";
        File.WriteAllText(written, Build.Of(version, Path.Combine(home, "windows")).Write());
        File.Move(written, ListOf(version));
        foreach (var old in Versions().Skip(Kept)) Directory.Delete(PathInside.Of(Builds, old), recursive: true);
    }

    private string ListOf(string version) => Path.Combine(Builds, version, "windows.json");

    private IEnumerable<string> Versions() => Directory.Exists(Builds)
        ? Directory.EnumerateDirectories(Builds).Select(path => Path.GetFileName(path)!).OrderByDescending(Version.Parse)
        : [];
}
