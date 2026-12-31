using System.Diagnostics;
using Misfits.Builds;

namespace Misfits.Starter;

/// <summary>One double click: fetches what changed since the last time, starts the game, and sends its saves home while it runs.</summary>
internal static class Program
{
    public const string Before = "--before";

    private const string Renewed = "--renewed";
    private const string Game = "FortMisfits.exe";

    private static readonly string[] Addresses = ["http://192.168.68.84:8610", "http://irvan-big.local:8610"];
    private static readonly TimeSpan BetweenSends = TimeSpan.FromSeconds(10);

    private static async Task<int> Main(string[] args)
    {
        try
        {
            await Play(args);
            return 0;
        }
        catch (Exception fault) // whatever it is, the window must stay open long enough to be read
        {
            Console.WriteLine($"\nThat did not work: {fault.Message}\nPress Enter to close.");
            Console.ReadLine();
            return 1;
        }
    }

    private static async Task Play(string[] args)
    {
        Console.WriteLine("Fort Misfits");
        var itself = new Itself(Environment.ProcessPath!);
        using var home = await HomePc.Find(Addresses);
        if (home is null) Console.WriteLine("The PC at home does not answer.");
        else if (!args.Contains(Renewed) && await itself.Renew(home))
        {
            Process.Start(new ProcessStartInfo(Environment.ProcessPath!, [.. args, Renewed]) { UseShellExecute = false });
            return;
        }

        var here = new InstalledBuilds(Path.Combine(FolderFor(Environment.SpecialFolder.LocalApplicationData), "FortMisfits"));
        var build = args.Contains(Before) ? here.All.ElementAtOrDefault(1) : await Newest(home, here);
        if (build is null) throw new InvalidOperationException(args.Contains(Before) ? "There is no build before this one here." : "No build is here yet.");
        if (here.All.Count > 1) itself.OfferTheBuildBefore();

        Console.WriteLine($"Starting {build.Version}. This window closes with the game.");
        await Run(Path.Combine(here.FolderOf(build.Version), Game), home);
    }

    private static async Task<Build?> Newest(HomePc? home, InstalledBuilds here)
    {
        var newest = home is null ? null : await home.Newest();
        if (newest is null) return here.All.FirstOrDefault();
        if (here.All.Any(build => build.Version == newest.Version)) here.Choose(newest);
        else
        {
            Console.WriteLine($"Fetching {newest.Version}.");
            await new Fetch(home!, here, (done, all) => Console.Write($"\r  {done / 1_000_000} of {all / 1_000_000} MB   ")).Run(newest);
            Console.WriteLine();
        }
        return newest;
    }

    private static async Task Run(string program, HomePc? home)
    {
        using var game = Process.Start(new ProcessStartInfo(program) { WorkingDirectory = Path.GetDirectoryName(program), UseShellExecute = false })!;
        var closed = game.WaitForExitAsync();
        if (home is not null)
        {
            var back = new WayBack(home, Path.Combine(FolderFor(Environment.SpecialFolder.ApplicationData), "FortMisfits"), Environment.MachineName);
            while (await Task.WhenAny(closed, Task.Delay(BetweenSends)) != closed) await back.Send();
            await back.Send();
        }
        await closed;
    }

    private static string FolderFor(Environment.SpecialFolder folder) => Environment.GetFolderPath(folder);
}
