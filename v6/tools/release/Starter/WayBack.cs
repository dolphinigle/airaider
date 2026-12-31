namespace Misfits.Starter;

/// <summary>Sends saves, error reports and logs home as they change, so that a fault can be played again there.</summary>
internal sealed class WayBack(HomePc home, string gameFolder, string computer)
{
    private static readonly string[] Sent = ["saves", "reports", "logs"];

    private readonly Dictionary<string, (long Length, DateTime Changed)> known = [];

    /// <summary>What can't be read or sent just now is sent the next time.</summary>
    public async Task Send()
    {
        foreach (var file in Sent.Select(name => new DirectoryInfo(Path.Combine(gameFolder, name))).Where(folder => folder.Exists)
                     .SelectMany(folder => folder.EnumerateFiles("*", SearchOption.AllDirectories)))
        {
            var state = (file.Length, file.LastWriteTimeUtc);
            if (known.TryGetValue(file.FullName, out var last) && last == state) continue;
            try
            {
                await using var content = new FileStream(file.FullName, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
                await home.Send(computer, Path.GetRelativePath(gameFolder, file.FullName).Replace('\\', '/'), content);
                known[file.FullName] = state;
            }
            catch (Exception later) when (later is IOException or HttpRequestException or TaskCanceledException) { }
        }
    }
}
