using Misfits.Core;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Journal;

/// <summary>What of an entry was found, in all games together.</summary>
/// <param name="Parts">In their order; of something that has none, empty.</param>
/// <param name="At">When the last of it was found.</param>
/// <param name="IsNew">The player hasn't looked at all of it yet.</param>
internal sealed record FoundOne(JournalEntry Entry, Seq<string> Parts, DateTimeOffset At, bool IsNew, Profile From)
{
    /// <summary>The names its texts had when this part was found.</summary>
    public IReadOnlyDictionary<string, string> With(string? part) => From.Find(Entry.NameOf(part))?.With ?? new Dictionary<string, string>();

    /// <summary>The first that was found of it: what it is shown by.</summary>
    public string? Part => Parts.Count > 0 ? Parts[0] : null;
}

/// <summary>A chapter: all it can hold, and what of that is found.</summary>
internal sealed class ChapterFinds
{
    private readonly Dictionary<string, FoundOne> _found = [];

    public ChapterFinds(JournalContents contents, Profile profile)
    {
        (Contents, BySection) = (contents, contents.Entries.GroupBy(entry => entry.Section).ToDictionary(one => one.Key, one => one.ToSeq()));
        foreach (JournalEntry entry in contents.Entries)
        {
            ProfileEntry[] kept = [.. entry.Names.Select(profile.Find).OfType<ProfileEntry>()];
            if (kept.Length == 0) continue;
            _found.Add(entry.What, new(entry, entry.Parts.Where(part => profile.Find(entry.NameOf(part)) is not null).ToSeq(), kept.Max(one => one.At), kept.Any(one => profile.Find(Looked(one.What)) is null), profile));
        }
        Newest = _found.Values.OrderByDescending(one => one.At).ThenBy(one => one.Entry.What, StringComparer.Ordinal).ToSeq();
    }

    public JournalContents Contents { get; }
    public IReadOnlyDictionary<int, Seq<JournalEntry>> BySection { get; }
    public Seq<FoundOne> Newest { get; private set; }
    public int New => Newest.Count(one => one.IsNew);

    public FoundOne? Of(JournalEntry entry) => _found.GetValueOrDefault(entry.What);
    public FoundOne? Of(string what) => _found.GetValueOrDefault(what);

    /// <summary>Under which name it stays that somebody looked at it.</summary>
    public static string Looked(string name) => "looked/" + name;

    /// <summary>The player has it before them now.</summary>
    public void LookAt(FoundOne one)
    {
        _found[one.Entry.What] = one with { IsNew = false };
        Newest = Newest.Select(each => each.Entry.What == one.Entry.What ? one with { IsNew = false } : each).ToSeq();
    }
}
