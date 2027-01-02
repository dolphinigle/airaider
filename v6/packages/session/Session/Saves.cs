using Misfits.Core;

namespace Misfits.Session;

/// <summary>A save in the folder: where it is, and what is known about it, or why it can't be read.</summary>
public sealed record FoundSave(string Path, AboutSave? About, string? Fault);

/// <summary>The folder of saves: a folder for each company, also for two of one name, in it the game as it is now, the starts of the last weeks, and the player's own saves.</summary>
public sealed class Saves(string folder)
{
    /// <summary>1288, 4149: so many starts of a week stay.</summary>
    public const int WeekStartsKept = 3;

    public string Folder => folder;
    private const string Ending = ".save", Now = "now", Week = "week-", Own = "own-";
    private const int NumberInName = 8;

    /// <summary>All saves, the newest first.</summary>
    public IReadOnlyList<FoundSave> All() => !Directory.Exists(folder) ? [] :
        [.. Directory.EnumerateFiles(folder, "*" + Ending, SearchOption.AllDirectories).Concat(HalfSwapped()).Select(Find).OrderByDescending(save => save.About?.SavedAt).ThenBy(save => save.Path, StringComparer.Ordinal)];

    /// <summary>The game goes on from here; when that file is broken or gone, from the one before it.</summary>
    /// <exception cref="UnreadableSave">Neither can be read.</exception>
    public static T Open<T>(string path, Func<string, T> open)
    {
        try { return open(path); }
        catch (UnreadableSave fault) when (fault is not SaveOfAnotherBuild && File.Exists(SaveFile.Before(path))) { return open(SaveFile.Before(path)); }
    }

    /// <summary>The player threw it away.</summary>
    public static void Delete(FoundSave save)
    {
        File.Delete(save.Path);
        File.Delete(SaveFile.Before(save.Path));
    }

    internal DateTimeOffset? OldestOf(string number) => All().Where(save => save.About?.Number == number).Min(save => save.About?.SavedAt);

    internal string PathOf(AboutSave about) => Path.Combine(FolderOf(about), about.Kind switch
    {
        SaveKind.Now => Now,
        SaveKind.WeekStart => $"{Week}{about.Game.Week:0000}",
        _ => Own + NameFor(about.Title),
    } + Ending);

    /// <summary>By when they were written: whoever went back to an older save begins the same weeks again.</summary>
    internal void DropOldWeekStarts(AboutSave of)
    {
        foreach (FoundSave old in Directory.EnumerateFiles(FolderOf(of), $"{Week}*{Ending}").Select(Find).OrderByDescending(save => save.About?.SavedAt).ThenByDescending(save => save.Path, StringComparer.Ordinal).Skip(WeekStartsKept)) Delete(old);
    }

    /// <summary>A company that was given another name keeps the folder it has.</summary>
    private string FolderOf(AboutSave about)
    {
        string number = $"-{about.Number[..Math.Min(about.Number.Length, NumberInName)]}";
        return (Directory.Exists(folder) ? Directory.EnumerateDirectories(folder, "*" + number).FirstOrDefault() : null) ?? Path.Combine(folder, NameFor(about.Game.Company) + number);
    }

    /// <summary>The PC stopped between the two halves of a swap: only the one before is left, and the save is still there.</summary>
    private IEnumerable<string> HalfSwapped() =>
        Directory.EnumerateFiles(folder, SaveFile.Before("*" + Ending), SearchOption.AllDirectories).Select(before => before[..^SaveFile.Before("").Length]).Where(path => !File.Exists(path));

    private static FoundSave Find(string path)
    {
        try { return new(path, SaveFile.ReadAbout(File.Exists(path) ? path : SaveFile.Before(path)), null); }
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
