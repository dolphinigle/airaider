using Godot;
using Misfits.Media;

namespace Misfits.Game.Pictures;

/// <summary>Where this game finds its pictures and sounds: first what was made in play, then the finished files.</summary>
public static class MediaHere
{
    /// <param name="drawn">What was made in play; the open company names its files.</param>
    public static IMediaSource Open(out DrawnFiles drawn)
    {
        drawn = new DrawnFiles(ProjectSettings.GlobalizePath("user://drawn"));
        if (Directory.Exists(Packs))
            return new MediaFiles(drawn, new PackedFiles(Packs));
        // Started from the project, not built: the files where they were made, so that a new one shows without packing.
        var sets = ProjectSettings.GlobalizePath("res://") + "../../tools/media/sets.json";
        return OS.HasFeature("editor") ? new MediaFiles(drawn, new LooseFiles(SetTable.Read(sets))) : drawn;
    }

    /// <summary>Beside the program, or where <c>-- --packs=folder</c> says.</summary>
    public static string Packs { get; } =
        OS.GetCmdlineUserArgs().FirstOrDefault(a => a.StartsWith(PacksOption, StringComparison.Ordinal))?[PacksOption.Length..]
        ?? Path.Combine(Path.GetDirectoryName(OS.GetExecutablePath())!, "packs");

    private const string PacksOption = "--packs=";
}
