using System.Net;
using System.Net.Http.Headers;
using Misfits.Builds;

namespace Misfits.Starter;

/// <summary>The PC at home that has the builds, asked over the home network.</summary>
internal sealed class HomePc(HttpClient http) : IDisposable
{
    private static readonly TimeSpan Patience = TimeSpan.FromSeconds(3);

    /// <summary>The first of the addresses that answers; null when none does.</summary>
    public static async Task<HomePc?> Find(IEnumerable<string> addresses)
    {
        foreach (var address in addresses)
        {
            var http = new HttpClient(new SocketsHttpHandler { ConnectTimeout = Patience }) { BaseAddress = new(address) };
            try
            {
                using var answer = await http.GetAsync("/");
                if (answer.IsSuccessStatusCode) return new(http);
            }
            catch (HttpRequestException) { }
            catch (TaskCanceledException) { }
            http.Dispose();
        }
        return null;
    }

    /// <summary>Null when no build was put up yet.</summary>
    public async Task<Build?> Newest()
    {
        using var answer = await http.GetAsync("/newest");
        return answer.StatusCode == HttpStatusCode.NotFound ? null : Build.Read(await answer.EnsureSuccessStatusCode().Content.ReadAsStringAsync());
    }

    public async Task<byte[]> Piece(string version, BuildFile file, int piece)
    {
        var from = BuildFile.PlaceOf(piece);
        using var ask = new HttpRequestMessage(HttpMethod.Get, $"/builds/{version}/{Escaped(file.Path)}");
        ask.Headers.Range = new RangeHeaderValue(from, from + file.LengthOf(piece) - 1);
        using var answer = await http.SendAsync(ask);
        return await answer.EnsureSuccessStatusCode().Content.ReadAsByteArrayAsync();
    }

    public Task<string> StarterSum() => http.GetStringAsync("/starter/sum");

    public Task<byte[]> Starter() => http.GetByteArrayAsync("/starter");

    public async Task Send(string computer, string path, Stream content)
    {
        using var answer = await http.PutAsync($"/from/{Uri.EscapeDataString(computer)}/{Escaped(path)}", new StreamContent(content));
        answer.EnsureSuccessStatusCode();
    }

    public void Dispose() => http.Dispose();

    private static string Escaped(string path) => string.Join('/', path.Split('/').Select(Uri.EscapeDataString));
}
