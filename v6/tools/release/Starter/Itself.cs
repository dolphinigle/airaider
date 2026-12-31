using Misfits.Builds;

namespace Misfits.Starter;

/// <summary>The starter's own file. It takes over a newer starter by itself, so it has to be downloaded by hand only once.</summary>
internal sealed class Itself(string path)
{
    private string Old => path + ".old";

    /// <summary>True when a newer one now lies in its place and should be started instead.</summary>
    public async Task<bool> Renew(HomePc home)
    {
        try { return await Replace(home); }
        catch (Exception locked) when (locked is IOException or UnauthorizedAccessException) { return false; } // the old one still plays
    }

    /// <summary>A second thing to double-click, beside the starter: the build before.</summary>
    public void OfferTheBuildBefore() => File.WriteAllText(
        Path.Combine(Path.GetDirectoryName(path)!, "Play the build before.cmd"), $"@start \"\" \"%~dp0{Path.GetFileName(path)}\" {Program.Before}\r\n");

    private async Task<bool> Replace(HomePc home)
    {
        File.Delete(Old);
        var sum = await home.StarterSum();
        if (sum == BuildFile.Sum(await File.ReadAllBytesAsync(path))) return false;
        var newer = await home.Starter();
        if (BuildFile.Sum(newer) != sum) return false;
        var next = path + ".new";
        await File.WriteAllBytesAsync(next, newer);
        File.Move(path, Old); // Windows lets a running program be renamed, but not overwritten
        File.Move(next, path);
        return true;
    }
}
