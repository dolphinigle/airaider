using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Session;

internal enum SentState { Sent, Arrived, Refused }

/// <summary>One request that went out, and what came back.</summary>
internal sealed record SentRequest(string Key, SentState State, DateTimeOffset At, Seq<Reply> Fields);

/// <summary>
/// What one company sent to the AI and what came back, in a file of its own. The file only grows, a line for each news, and the last line of a key counts:
/// so nothing that was paid for is lost by a crash. An older save that is played again the same way finds its answers here.
/// </summary>
internal sealed class Outbox
{
    private static readonly TimeSpan KeptAtLeast = TimeSpan.FromDays(30);
    private readonly string _path;
    private readonly JsonSerializerOptions _form;
    private readonly Dictionary<string, SentRequest> _all = [];

    private Outbox(string path, JsonSerializerOptions form) => (_path, _form) = (path, form);

    /// <param name="oldestSave">When the oldest save of this company was made: it may still want whatever came after it.</param>
    public static Outbox Open(string folder, string company, DateTimeOffset now, DateTimeOffset? oldestSave, JsonSerializerOptions form)
    {
        Outbox outbox = new(Path.Combine(folder, company + ".jsonl"), form);
        // Without it something is asked for twice at worst. That is no reason not to open the game.
        try { outbox.Read(now - KeptAtLeast, oldestSave); }
        catch (Exception fault) when (fault is IOException or UnauthorizedAccessException) { }
        return outbox;
    }

    /// <summary>The same week played again with the same facts gives the same key; other facts give another, though the number is the same.</summary>
    public static string KeyOf(string company, Request request, string dealt) => Fingerprint(JsonSerializer.Serialize(new object[] { company, request.Id.Number, request.Kind, dealt }));

    public SentRequest? Find(string key) => _all.GetValueOrDefault(key);

    /// <summary>Notes it, and gives what has to be written to the disk.</summary>
    public string Note(SentRequest sent)
    {
        _all[sent.Key] = sent;
        return LineOf(sent);
    }

    public void Write(string line)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(_path)!);
        using FileStream file = new(_path, FileMode.Append);
        file.Write(Encoding.UTF8.GetBytes(line + "\n"));
        file.Flush(flushToDisk: true);
    }

    private void Read(DateTimeOffset keptFrom, DateTimeOffset? oldestSave)
    {
        if (!File.Exists(_path)) return;
        foreach (string line in File.ReadLines(_path))
        {
            // The last line may be cut off, if the PC went down while it was written.
            try { if (JsonSerializer.Deserialize<SentRequest>(line, _form) is { } sent) _all[sent.Key] = sent; }
            catch (JsonException) { }
        }
        foreach (SentRequest old in _all.Values.Where(sent => sent.At < keptFrom && (oldestSave is null || oldestSave > sent.At)).ToList()) _all.Remove(old.Key);
        string fresh = _path + ".new";
        File.WriteAllLines(fresh, _all.Values.Select(LineOf));
        File.Move(fresh, _path, overwrite: true);
    }

    private string LineOf(SentRequest sent) => JsonSerializer.Serialize(sent, _form);

    private static string Fingerprint(string of) => Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(of)));
}
