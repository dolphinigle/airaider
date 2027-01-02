using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Journal;

/// <summary>Find: everything that was ever found, in all open chapters at once.</summary>
internal sealed partial class JournalPage
{
    private const float MarksHigh = 56;
    private const int Longest = 30;
    /// <summary>Listed beside the game, from the first time Find is opened.</summary>
    private readonly Dictionary<JournalChapter, Task<Seq<Findable>>> _findables = [];
    /// <summary>It stays while the pages under it change, so that one can go on typing.</summary>
    private Field? _field;
    /// <summary>Where Find was opened.</summary>
    private JournalAt? _before;
    private int _listed;

    /// <summary>Everything can be found.</summary>
    public bool HasListed => _isLaid && _listed == _finds.Count && _finds.Count == _reads.Count;

    private void Find()
    {
        _before = _at;
        Open(new(_at.Chapter, Sought: ""));
    }

    /// <summary>What was found in this chapter. Empty as long as it is still being listed.</summary>
    private Seq<JournalEntry> Hits(JournalChapter chapter) => _findables.GetValueOrDefault(chapter) is { IsCompletedSuccessfully: true } all ? Findable.In(all.Result, _at.Sought!) : [];

    /// <summary>Another chapter is listed, or can be by now.</summary>
    private void List()
    {
        foreach ((JournalChapter chapter, ChapterFinds finds) in _finds)
        {
            if (!_book.IsOpen(chapter) || _findables.ContainsKey(chapter)) continue;
            Seq<FoundOne> found = finds.Newest;
            _findables.Add(chapter, Task.Run(() => _book.Words.Findables(finds.Contents, found)));
        }
        int listed = _findables.Values.Count(one => one.IsCompleted);
        if (listed == _listed) return;
        _listed = listed;
        _isLaid = false;
    }

    /// <summary>The field, and under it a mark for every chapter in which something was found.</summary>
    /// <returns>The chapter whose finds are shown.</returns>
    private JournalChapter? FindHead()
    {
        if (_field is null)
        {
            _field = new(_at.Sought!, Longest, now => Open(new(_at.Chapter, Sought: now))) { Position = Left.Position + new Vector2(66, -5), CustomMinimumSize = Vector2.Zero, Size = new(Left.Size.X - 66, 62) };
            _field.Line.PlaceholderText = _kit.Book.Say(Line.Of("journal/find-what"));
            // The line itself would only stop writing at the first Escape.
            _field.Line.GuiInput += happened =>
            {
                if (!happened.IsActionPressed("ui_cancel")) return;
                _field.Line.AcceptEvent();
                StepBack();
            };
            _page.AddChild(_field);
            _field.Line.GrabFocus();
        }
        (JournalChapter Chapter, int Many)[] hits = [.. JournalChapters.All.Select(chapter => (chapter, Hits(chapter).Count)).Where(one => one.Count > 0)];
        JournalChapter? shown = hits.Any(one => one.Chapter == _at.Chapter) ? _at.Chapter : hits.Select(one => (JournalChapter?)one.Chapter).FirstOrDefault();
        float each = Math.Min(104, Left.Size.X / Math.Max(1, hits.Length));
        foreach ((int at, (JournalChapter chapter, int many)) in hits.Index())
            Put(new IndexButton(_kit, new(null, "", SignOf(chapter), many), chapter == shown, new(each - 6, 44), () => Open(new(chapter, Sought: _at.Sought))) { Tip = new(Line.Of($"journal/chapters/{chapter}".ToLowerInvariant())) },
                Left.Position + new Vector2(at * each, HeadHigh));
        if (shown is null)
        {
            bool isDone = _findables.Count > 0 && _findables.Values.All(one => one.IsCompleted);
            Put(new Words(_kit, Line.Of(_at.Sought!.Trim().Length == 0 ? "journal/find-hint" : isDone ? "journal/find-nothing" : "journal/find-looking"), TextSize.Strong) { Size = new(Left.Size.X, 80), Ink = Colours.Faint, Wraps = true }, Left.Position + new Vector2(0, HeadHigh + 20));
        }
        return shown;
    }
}
