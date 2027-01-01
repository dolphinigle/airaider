using System.Net;
using Microsoft.AspNetCore.Builder;
using Misfits.Home;
using Misfits.Starter;
using Xunit;

namespace Misfits.Release.Tests;

/// <summary>The PC at home with its real server, and the other PC, both in one folder that goes away with the test.</summary>
public sealed class TwoPcs : IAsyncLifetime
{
    private readonly string folder = Directory.CreateTempSubdirectory("two-pcs-").FullName;
    private WebApplication? server;
    private long toldLast;

    internal Store Store => new(HomeFolder);
    internal HomePc Home { get; private set; } = null!;
    internal InstalledBuilds Here => new(Path.Combine(folder, "other"));
    internal string HomeFolder => Path.Combine(folder, "home");
    internal string GameFolder => Path.Combine(folder, "game");
    internal string Address => server!.Urls.Single();

    public async ValueTask InitializeAsync()
    {
        server = Server.On(Store, IPAddress.Loopback, 0);
        await server.StartAsync();
        Home = (await HomePc.Find([Address]))!;
    }

    public async ValueTask DisposeAsync()
    {
        Home.Dispose();
        await server!.DisposeAsync();
        Directory.Delete(folder, recursive: true);
    }

    internal void PutUp(string version, params (string Path, byte[] Content)[] files)
    {
        var made = Path.Combine(folder, "made");
        Directory.CreateDirectory(Path.Combine(made, "linux"));
        foreach (var (path, content) in files) Write(Path.Combine(made, "windows", path), content);
        Store.Put(version, made);
    }

    /// <summary>Fetches the newest build and gives the bytes that came over the network.</summary>
    internal async Task<long> FetchNewest()
    {
        toldLast = 0;
        await new Fetch(Home, Here, () => long.MaxValue, (done, _) => toldLast = done).Run((await Home.Newest())!);
        return toldLast;
    }

    internal byte[] Installed(string version, string path) => File.ReadAllBytes(Path.Combine(Here.FolderOf(version), path));

    internal static void Write(string file, byte[] content)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(file)!);
        File.WriteAllBytes(file, content);
    }

    /// <summary>Bytes that differ from piece to piece, the same for the same seed.</summary>
    internal static byte[] Bytes(int length, int seed)
    {
        var bytes = new byte[length];
        new Random(seed).NextBytes(bytes);
        return bytes;
    }
}
