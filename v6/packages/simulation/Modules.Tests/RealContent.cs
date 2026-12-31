namespace Misfits.Modules.Tests;

/// <summary>The game's own content, wherever the tests run from.</summary>
internal static class RealContent
{
    public static string Folder { get; } = Find();

    private static string Find()
    {
        DirectoryInfo? here = new(AppContext.BaseDirectory);
        while (here is not null && !File.Exists(Path.Combine(here.FullName, "Misfits.sln"))) here = here.Parent;
        return Path.Combine(here!.FullName, "content");
    }
}
