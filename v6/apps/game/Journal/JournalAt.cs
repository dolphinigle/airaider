using Misfits.Views;

namespace Misfits.Game.Journal;

/// <summary>Where the book is open. It opens there again.</summary>
/// <param name="Chapter">None: the map.</param>
/// <param name="Section">None: the chapter's contents.</param>
/// <param name="Topic">What of the section is shown. None: all.</param>
/// <param name="Page">Of the pictures, from 0.</param>
/// <param name="Picked">What lies open on the right page.</param>
/// <param name="Part">Which of its parts. None: the first that was found.</param>
/// <param name="Sought">What is typed into Find. None: Find isn't open.</param>
internal sealed record JournalAt(JournalChapter? Chapter, int? Section = null, string? Topic = null, int Page = 0, string? Picked = null, string? Part = null, bool IsNewest = false, string? Sought = null)
{
    /// <summary>These lie on one page, all at once.</summary>
    public static bool IsOnePage(JournalChapter? chapter) => chapter is JournalChapter.Goods or JournalChapter.Buildings or JournalChapter.Traits or JournalChapter.Items;
}
