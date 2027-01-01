namespace Misfits.Starter;

/// <summary>The disk has too little room for a build. Nothing was fetched.</summary>
internal sealed class NoRoomException(long needed, long free)
    : IOException($"It needs {needed / 1e9:0.0} GB of free room on this disk, and {free / 1e9:0.0} GB are free.");
