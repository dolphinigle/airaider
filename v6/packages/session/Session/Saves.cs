using Misfits.Core;

namespace Misfits.Session;

/// <summary>A save in the folder: where it is, and what is known about it, or why it can't be read.</summary>
public sealed record FoundSave(string Path, AboutSave? About, string? Fault);

/// <summary>The folder of saves: a folder for each company, in it the game as it is now, the starts of the last weeks, and the player's own saves.</summary>
public sealed class Saves(string folder)
{
    /// <summary>1288, 4149: so many starts of a week stay.</summary>
    public const int WeekStartsKept = 3;

    public string Folder => folder;
    private const string Ending = ".save", Now = "now", Week = "week-", Own = "own-";

    /// <summary>All saves, the newest first.</summary>
    public IReadOnlyList<FoundSave> All() => !Directory.Exists(folder) ? [] :
        [.. Directory.EnumerateFiles(folder, "*" + Ending, SearchOption.AllDirectories).Select(Find).OrderByDescending(save => save.About?.SavedAt).ThenBy(save => save.Path, StringComparer.Ordinal)];

    /// <summary>The game goes on from here; when that file is broken, from the one before it.</summary>
    /// <exception cref="UnreadableSave">Neither can be read.</exception>
    public static T Open<T>(string path, Func<string, T> open)
    {
        try { return open(path); }
        catch (UnreadableSave) when (File.Exists(SaveFile.Before(path))) { return open(SaveFile.Before(path)); }
    }

    /// <summary>The player threw it away.</summary>
    public static void Delete(FoundSave save)
    {
        File.Delete(save.Path);
        File.Delete(SaveFile.Before(save.Path));
    }

    internal DateTimeOffset? OldestOf(string number) => All().Where(save => save.About?.Number == number).Min(save => save.About?.SavedAt);

    internal string PathOf(AboutSave about) => Path.Combine(folder, NameFor(about.Company), about.Kind switch
    {
        SaveKind.Now => Now,
        SaveKind.WeekStart => $"{Week}{about.Week:0000}",
        _ => Own + NameFor(about.Title),
    } + Ending);

    internal void DropOldWeekStarts(string company)
    {
        string own = Path.Combine(folder, NameFor(company));
        foreach (string old in Directory.EnumerateFiles(own, $"{Week}*{Ending}").OrderDescending(StringComparer.Ordinal).Skip(WeekStartsKept)) Delete(new(old, null, null));
    }

    private static FoundSave Find(string path)
    {
        try { return new(path, SaveFile.ReadAbout(path), null); }
        catch (UnreadableSave fault) { return new(path, null, fault.Message); }
    }

    /// <summary>Whatever the player typed, as a name both Windows and Linux allow. Two titles that differ only in such letters stay two files.</summary>
    private static string NameFor(string title)
    {
        string plain = string.Concat(title.ToLowerInvariant().Select(letter => char.IsAsciiLetterOrDigit(letter) ? letter : '-')).Trim('-');
        if (plain == title && plain.Length is > 0 and < 60) return plain;
        ulong hash = 14695981039346656037;
        foreach (char letter in title) hash = unchecked((hash ^ letter) * 1099511628211);
        return $"{plain[..Math.Min(plain.Length, 40)]}-{hash & 0xFFFFFFFF:x8}".TrimStart('-');
    }
}
