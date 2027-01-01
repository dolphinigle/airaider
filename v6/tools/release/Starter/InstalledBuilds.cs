using Misfits.Builds;

namespace Misfits.Starter;

/// <summary>The builds on this PC, the newest choice first. Each has a folder and beside it its list, which is written when the folder is whole.</summary>
internal sealed class InstalledBuilds(string folder)
{
    private const int Kept = 2; // the one played, and the one before to go back to

    /// <summary>What was fetched for a build that is not whole yet. It outlives a break, so nothing is fetched twice.</summary>
    public string Fetching => Path.Combine(folder, "fetching");

    /// <summary>How many bytes are free on the disk the builds lie on.</summary>
    public long Room() => new DriveInfo(Directory.CreateDirectory(folder).FullName).AvailableFreeSpace;

    /// <summary>Only whole ones: a build with a file missing or cut short is as good as not there.</summary>
    public IReadOnlyList<Build> All => !Directory.Exists(Builds) ? [] :
        [.. new DirectoryInfo(Builds).EnumerateFiles("*.json")
            .OrderByDescending(list => list.LastWriteTimeUtc)
            .Select(list => Build.Read(File.ReadAllText(list.FullName)))
            .Where(IsWhole)];

    private string Builds => Path.Combine(folder, "builds");

    public string FolderOf(string version) => PathInside.Of(Builds, version);

    public string FileOf(Build build, BuildFile file) => PathInside.Of(FolderOf(build.Version), file.Path);

    /// <summary>
    /// Puts a build together from what was fetched and what the builds before have already. Nothing is copied:
    /// a file that did not change is one file on the disk with two names, so two builds take hardly more room than one.
    /// </summary>
    public void Add(Build build)
    {
        var before = All;
        var next = Path.Combine(folder, "next");
        Clear(next);
        foreach (var file in build.Files)
        {
            var to = PathInside.Of(next, file.Path);
            Directory.CreateDirectory(Path.GetDirectoryName(to)!);
            HardLink.Make(to, Has(before, file) ?? PathInside.Of(Fetching, file.Path));
        }
        Directory.CreateDirectory(Builds);
        Clear(FolderOf(build.Version));
        Directory.Move(next, FolderOf(build.Version));
        Clear(Fetching); // before the list: what is fetched next must never write into a file of a build that counts as whole
        File.WriteAllText(ListOf(build.Version), build.Write());
        foreach (var old in All.Skip(Kept)) Remove(old.Version);
    }

    /// <summary>Makes a build that is here already the first one again.</summary>
    public void Choose(Build build) => File.SetLastWriteTimeUtc(ListOf(build.Version), DateTime.UtcNow);

    /// <summary>Where this very file lies already, in one of these builds; null when it must be fetched.</summary>
    public string? Has(IEnumerable<Build> builds, BuildFile file) => builds
        .SelectMany(build => build.Files.Where(file.HasSameContentAs).Select(same => FileOf(build, same)))
        .FirstOrDefault();

    private static void Clear(string path)
    {
        if (Directory.Exists(path)) Directory.Delete(path, recursive: true);
    }

    private bool IsWhole(Build build) => build.Files.All(file => new FileInfo(FileOf(build, file)) is { Exists: true } there && there.Length == file.Length);

    private string ListOf(string version) => FolderOf(version) + ".json";

    /// <summary>A build that is still being played can't be removed; the next start tries again.</summary>
    private void Remove(string version)
    {
        try
        {
            Clear(FolderOf(version));
            File.Delete(ListOf(version));
        }
        catch (Exception open) when (open is IOException or UnauthorizedAccessException) { }
    }
}
