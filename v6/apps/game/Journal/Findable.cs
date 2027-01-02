using Misfits.Core;
using Misfits.Views;

namespace Misfits.Game.Journal;

/// <summary>One thing that Find can find.</summary>
/// <param name="Stands">Its topic and its section.</param>
internal sealed record Findable(JournalEntry Entry, string Name, string Stands)
{
    /// <summary>What begins with these letters in its name comes before what only stands in a section called so.</summary>
    public static Seq<JournalEntry> In(Seq<Findable> all, string sought)
    {
        string letters = sought.Trim();
        if (letters.Length == 0) return [];
        return all.Where(one => BeginsIn(one.Name, letters)).Concat(all.Where(one => !BeginsIn(one.Name, letters) && BeginsIn(one.Stands, letters))).Select(one => one.Entry).ToSeq();
    }

    /// <summary>Whether one of its words begins so, large or small.</summary>
    private static bool BeginsIn(string text, string letters)
    {
        for (int at = text.IndexOf(letters, StringComparison.CurrentCultureIgnoreCase); at >= 0; at = at + 1 < text.Length ? text.IndexOf(letters, at + 1, StringComparison.CurrentCultureIgnoreCase) : -1)
            if (at == 0 || !char.IsLetterOrDigit(text[at - 1])) return true;
        return false;
    }
}
