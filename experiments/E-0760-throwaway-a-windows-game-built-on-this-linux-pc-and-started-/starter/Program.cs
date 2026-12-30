// THROWAWAY (E-0760). Fetches what changed from the home PC, checks it, starts the game.
// The list is plain lines "sha256 size path", the first line the build's name.
using System.Diagnostics;
using System.Security.Cryptography;

var home = args.FirstOrDefault(a => a.StartsWith("http")) ?? "http://192.168.68.84:8610";
var noRun = args.Contains("--no-run");
var root = Path.GetFullPath(args.FirstOrDefault(a => a.StartsWith("--to="))?[5..]
    ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "FortMisfitsTest", "game"));
try
{
    using var http = new HttpClient { BaseAddress = new Uri(home), Timeout = TimeSpan.FromMinutes(30) };
    Console.WriteLine($"Asking {home} for the newest build ...");
    var lines = (await http.GetStringAsync("/list")).Split('\n', StringSplitOptions.RemoveEmptyEntries);
    Console.WriteLine($"Newest build: {lines[0]}");
    Directory.CreateDirectory(root);
    int fetched = 0; long bytes = 0; var watch = Stopwatch.StartNew();
    foreach (var line in lines.Skip(1))
    {
        var p = line.Split(' ', 3); var (sum, size, name) = (p[0], long.Parse(p[1]), p[2]);
        var to = Path.GetFullPath(Path.Combine(root, name));
        if (!to.StartsWith(root + Path.DirectorySeparatorChar)) throw new Exception("bad name in the list: " + name);
        if (File.Exists(to) && new FileInfo(to).Length == size && await Sum(to) == sum) continue;
        Console.WriteLine($"  {name} ({size / 1048576.0:0.0} MB)");
        Directory.CreateDirectory(Path.GetDirectoryName(to)!);
        var part = to + ".part";
        await using (var from = await http.GetStreamAsync("/file/" + Uri.EscapeDataString(name)))
        await using (var file = File.Create(part)) await from.CopyToAsync(file);
        if (await Sum(part) != sum) throw new Exception(name + " arrived damaged, start me again");
        File.Move(part, to, true); fetched++; bytes += size;
    }
    Console.WriteLine($"{fetched} files fetched, {bytes / 1048576.0:0.0} MB, {watch.Elapsed.TotalSeconds:0.0} s");
    await File.WriteAllTextAsync(Path.Combine(root, "home.txt"), home);
    if (noRun) return 0;
    Process.Start(new ProcessStartInfo(Path.Combine(root, "FortTest.exe")) { WorkingDirectory = root, UseShellExecute = false });
    await Task.Delay(1500);
    return 0;
}
catch (Exception e)
{
    Console.WriteLine("\nIt did not work: " + e.Message + "\nPress Enter to close.");
    if (!noRun) Console.ReadLine();
    return 1;
}

static async Task<string> Sum(string file)
{
    await using var s = File.OpenRead(file);
    return Convert.ToHexStringLower(await SHA256.HashDataAsync(s));
}
