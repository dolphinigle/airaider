using System.Net;
using Misfits.Builds;

namespace Misfits.Home;

/// <summary>Gives out the newest build and the starter, and takes back saves, error reports and logs.</summary>
public static class Server
{
    private const long LargestSave = 200_000_000;

    private const string Page = """
        <!doctype html><meta charset="utf-8"><title>Fort Misfits</title>
        <body style="font: 20px/1.5 sans-serif; margin: 3em">
        <h1>Fort Misfits</h1>
        <p><a href="/starter">Download the starter</a>, put it on your desktop and open it. It fetches the newest build and starts it.</p>
        """;

    public static WebApplication On(Store store, IPAddress address, int port)
    {
        // Its own folder, not the one it was started from: the framework watches all that lies below.
        var building = WebApplication.CreateSlimBuilder(new WebApplicationOptions { ContentRootPath = AppContext.BaseDirectory });
        building.Logging.SetMinimumLevel(LogLevel.Warning);
        building.WebHost.ConfigureKestrel(server =>
        {
            server.Listen(address, port);
            server.Limits.MaxRequestBodySize = LargestSave;
        });
        var app = building.Build();
        app.Use((asked, next) => Answer(asked, next, asked.Connection.RemoteIpAddress));
        app.MapGet("/", () => Results.Content(Page, "text/html"));
        app.MapGet("/newest", () => store.Newest() is { } list ? Results.Content(list, "application/json") : Results.NotFound());
        app.MapGet("/builds/{version}/{**path}", (string version, string path) =>
            Results.File(store.FileOf(version, path), enableRangeProcessing: true));
        app.MapGet("/starter", () => Results.File(store.Starter, "application/octet-stream", Path.GetFileName(store.Starter)));
        app.MapGet("/starter/sum", async () => BuildFile.Sum(await File.ReadAllBytesAsync(store.Starter)));
        app.MapPut("/from/{computer}/{**path}", (string computer, string path, HttpRequest sent) => Take(store.Received(computer, path), sent.Body));
        return app;
    }

    private static async Task Answer(HttpContext asked, RequestDelegate next, IPAddress? who)
    {
        try
        {
            if (HomeNetwork.Has(who)) await next(asked);
            else asked.Response.StatusCode = StatusCodes.Status403Forbidden;
        }
        catch (UnauthorizedAccessException) { asked.Response.StatusCode = StatusCodes.Status403Forbidden; }
        catch (Exception missing) when (missing is FileNotFoundException or DirectoryNotFoundException) { asked.Response.StatusCode = StatusCodes.Status404NotFound; }
    }

    private static async Task Take(string to, Stream body)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(to)!);
        var part = to + ".part";
        await using (var file = File.Create(part)) await body.CopyToAsync(file);
        File.Move(part, to, overwrite: true);
    }
}
