using Godot;

namespace Misfits.Game.Screens;

/// <summary>Where the tables and words lie: beside the program, or, started from the project, where they are written.</summary>
public static class ContentHere
{
    public static string Folder { get; } = Path.Combine(Path.GetDirectoryName(OS.GetExecutablePath())!, "content") is var beside && Directory.Exists(beside)
        ? beside : Path.GetFullPath(ProjectSettings.GlobalizePath("res://") + "../../content");
}
