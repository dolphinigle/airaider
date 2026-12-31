using System.Text.Json;
using Misfits.Core;

namespace Misfits.Session;

/// <summary>
/// Everything needed to play an error again: the state the week began with, and every command since. It holds no more of the player than a save.
/// </summary>
public sealed record ErrorReport(AboutSave About, string Error, ReadOnlyMemory<byte> State, string Commands)
{
    private const string Ending = ".report";

    internal string Write(string folder)
    {
        string path = Path.Combine(folder, $"{About.SavedAt:yyyyMMdd-HHmmss-fff}{Ending}");
        SaveFile.Write(path, About, JsonSerializer.SerializeToUtf8Bytes(new[] { Error, Commands }), State.ToArray());
        return path;
    }

    public static ErrorReport Read(string path)
    {
        string[] lines = File.ReadAllLines(path);
        string[] middle = JsonSerializer.Deserialize<string[]>(lines[1])!;
        return new(JsonSerializer.Deserialize<AboutSave>(lines[0])!, middle[0], System.Text.Encoding.UTF8.GetBytes(lines[2]), middle[1]);
    }

    /// <summary>Plays it to its last command. The error comes again there, unless it has been mended.</summary>
    public Reading PlayAgain(Rules rules)
    {
        Reading reading = rules.Read(rules.Load(State));
        foreach (Command command in JsonSerializer.Deserialize<Seq<Command>>(Commands, rules.Form)!) rules.Apply(reading, command);
        return reading;
    }
}
