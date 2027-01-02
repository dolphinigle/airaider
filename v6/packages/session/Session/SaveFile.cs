using System.Text;
using System.Text.Json;
using Misfits.Core;

namespace Misfits.Session;

public enum SaveKind { Own, Now, WeekStart }

/// <summary>What is told of a game wherever it can be opened.</summary>
public sealed record AboutGame(string Company, int Week)
{
    /// <summary>The pictures of a few who are in it, by their names.</summary>
    public IReadOnlyList<string> Faces { get; init; } = [];
    /// <summary>The company's flag, as whoever shows it writes it.</summary>
    public string? Flag { get; init; }
}

/// <summary>What the list of saves shows without opening the game in it.</summary>
/// <param name="Content">The fingerprint of the content it was played with.</param>
/// <param name="Number">128 random bits: two companies of one name are still two.</param>
public sealed record AboutSave(string Build, string Content, AboutGame Game, string Number, string Title, SaveKind Kind, DateTimeOffset SavedAt, string? Scenario = null);

/// <summary>A save on the disk: a line about it, a line for the desk, then the state. So a list of saves reads only their first lines.</summary>
internal static class SaveFile
{
    /// <summary>Written beside the old one, then swapped, with the old one kept: whatever breaks half way, one good save is there.</summary>
    public static void Write(string path, AboutSave about, byte[] desk, byte[] state)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        string fresh = path + ".new";
        using (FileStream file = new(fresh, FileMode.Create))
        {
            foreach (byte[] line in new[] { JsonSerializer.SerializeToUtf8Bytes(about), desk, state })
            {
                file.Write(line);
                file.WriteByte((byte)'\n');
            }
            file.Flush(flushToDisk: true);
        }
        if (File.Exists(path)) File.Replace(fresh, path, Before(path));
        else File.Move(fresh, path);
    }

    public static byte[] Of(Desk desk) => JsonSerializer.SerializeToUtf8Bytes(desk.Choices);

    public static AboutSave ReadAbout(string path)
    {
        using StreamReader file = new(path, Encoding.UTF8);
        return About(file.ReadLine() ?? "");
    }

    public static (AboutSave About, Desk Desk, ReadOnlyMemory<byte> State) Read(string path)
    {
        ReadOnlyMemory<byte> file;
        try { file = File.ReadAllBytes(path); }
        catch (Exception fault) when (fault is FileNotFoundException or DirectoryNotFoundException) { throw new UnreadableSave("The save is gone.", fault); }
        ReadOnlyMemory<byte> about = NextLine(ref file), desk = NextLine(ref file);
        try { return (About(Encoding.UTF8.GetString(about.Span)), new(JsonSerializer.Deserialize<SortedDictionary<string, JsonElement>>(desk.Span)!), file); }
        catch (JsonException fault) { throw new UnreadableSave("The save is damaged.", fault); }
    }

    /// <summary>The save this one took the place of.</summary>
    public static string Before(string path) => path + ".before";

    private static AboutSave About(string line)
    {
        try { return JsonSerializer.Deserialize<AboutSave>(line) is { Game: not null } about ? about : throw new UnreadableSave("The save tells nothing of its game."); }
        catch (JsonException fault) { throw new UnreadableSave("The save is damaged.", fault); }
    }

    private static ReadOnlyMemory<byte> NextLine(ref ReadOnlyMemory<byte> file)
    {
        int end = file.Span.IndexOf((byte)'\n');
        if (end < 0) throw new UnreadableSave("The save is cut off.");
        ReadOnlyMemory<byte> line = file[..end];
        file = file[(end + 1)..];
        return line;
    }
}
