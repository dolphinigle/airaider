using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Events;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Year;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.People.Memories;

/// <summary>
/// What somebody has lived through, a page of Character (docs/design/memories.md, pictures character-guide/13 to 15): a year week by week, their whole life,
/// or the greatest of it.
/// </summary>
internal sealed partial class MemoriesPart : Control
{
    private const float BarHigh = MemoryBar.High, Gap = 10;
    private const int InARow = 2;
    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly PaperTools _tools;
    private readonly MemoryBar _bar;
    private readonly LongSheet _sheet = new();
    private readonly Words _nothing;
    private readonly Control _menus = new() { MouseFilter = MouseFilterEnum.Ignore };
    private MemoriesView? _view;
    private MemoryChoice? _choice;
    private Dictionary<Id<NewsStory>, StoryWords> _stories = [];
    private Task<Dictionary<Id<NewsStory>, StoryWords>>? _coming;

    public MemoriesPart(KitTools kit, OpenThings open, PaperTools tools)
    {
        (_kit, _open, _tools) = (kit, open, tools);
        _bar = new(kit, _menus, Choose);
        _nothing = new(kit, Line.Of("memories/nothing"), TextSize.Strong) { Align = HorizontalAlignment.Center, Visible = false };
        foreach (Control part in new Control[] { _sheet, _bar, _nothing, _menus }) AddChild(part);
        Resized += Place;
    }

    /// <summary>The sheet it is the last part of.</summary>
    public LongSheet Around { init => _sheet.Around = value; }

    /// <summary>Of somebody else it opens on the year that runs; of the same it stays where it is.</summary>
    /// <param name="choice">Only the gallery asks for one.</param>
    public void Show(Id<Unit> unit, MemoryChoice? choice = null)
    {
        if (_tools.Game() is not { } game) return;
        MemoriesView view = game.MemoriesView(unit);
        if (view.Equals(_view) && choice is null) return;
        bool isOther = view.Of != _view?.Of;
        _view = view;
        Choose(choice ?? (isOther || _choice is null ? new(MemorySpan.Year, view.Years[^1], MemoryFilter.Nothing) : _choice));
    }

    /// <summary>The menu of who was in them, for the gallery.</summary>
    public void OpenPeople() => _bar.OpenPeople();

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Process(double delta)
    {
        if (_coming is not { IsCompleted: true } come) return;
        _coming = null;
        // What can't be read is the fault of a broken file, and is seen where every fault is.
        _stories = come.GetAwaiter().GetResult();
        Fill();
    }

    private void Choose(MemoryChoice choice)
    {
        if (_view is null || _tools.Game() is not { } game) return;
        _choice = choice;
        _bar.Show(_view, choice);
        // The stories' words lie on the disk, and are asked for beside the game.
        var asked = Chosen().Select(memory => memory.Story?.Story).OfType<NewsStory>().Distinct().Select(story => (story.Id, Find: _tools.Words.StoryFor(game, story))).ToArray();
        _coming = Task.Run(() => (from one in asked let found = one.Find() where found is not null select (one.Id, found)).ToDictionary());
    }

    private IEnumerable<MemoryView> Chosen() => _choice!.Span switch
    {
        MemorySpan.Greatest => _view!.Greatest.Where(_choice.Filter.Lets),
        MemorySpan.Life => _view!.Those(_choice.Filter),
        _ => _view!.Those(_choice.Filter, _choice.Year),
    };

    private void Place()
    {
        if (Size.X <= 0) return;
        (_bar.Size, _sheet.Position, _sheet.Size) = (new(LongSheet.WideIn(Size.X), BarHigh), new(0, BarHigh + Gap), new(Size.X, Size.Y - BarHigh - Gap));
        (_menus.Position, _menus.Size) = (new(0, BarHigh), new(LongSheet.WideIn(Size.X), Size.Y - BarHigh));
        (_nothing.Position, _nothing.Size) = (new(0, BarHigh + 60), new(Size.X, 60));
        Fill();
    }

    private void Fill()
    {
        if (_choice is null || _coming is not null || Size.X <= 0) return;
        float wide = LongSheet.WideIn(Size.X);
        MemoryView[] all = [.. Chosen()];
        _nothing.Visible = all.Length == 0;
        _sheet.Show(_choice.Span == MemorySpan.Greatest ? Large(all, wide) : ByWeek(all, wide));
    }

    private IEnumerable<Control> ByWeek(MemoryView[] all, float wide)
    {
        foreach (IGrouping<int, MemoryView> week in all.GroupBy(memory => memory.Week))
        {
            MemoryView first = week.First();
            yield return new WeekLine(_kit, first.Season, _choice!.Span == MemorySpan.Life ? WhenOf(first) : Line.Of("paper/week-of-year", ("week", Amount.Of(first.OfYear))), wide);
            foreach (MemoryView memory in week) yield return new MemoryCard(_kit, memory, _stories, ActOf(memory), wide);
        }
    }

    private IEnumerable<Control> Large(MemoryView[] all, float wide)
    {
        float each = (wide - Gap * 2) / InARow;
        foreach (MemoryView[] row in all.Chunk(InARow))
        {
            IEnumerable<Control> cards = row.Select(memory => new LargeMemory(_kit, memory, _stories, WhenOf(memory), ActOf(memory), each));
            IEnumerable<Control> empty = Enumerable.Range(0, InARow - row.Length).Select(_ => new Control { Size = new(each, 1), MouseFilter = MouseFilterEnum.Ignore });
            yield return new SideBySide([.. cards, .. empty], wide, Gap * 2, Gap * 2);
        }
    }

    private static Line WhenOf(MemoryView memory) => Line.Of("memories/year-and-week", ("year", Amount.Of(memory.Year)), ("week", Amount.Of(memory.OfYear)));

    /// <summary>A week's event opens its story. None: there is nothing to open.</summary>
    private Action? ActOf(MemoryView memory)
    {
        if (memory.Story is not { } story || !_stories.TryGetValue(story.Story.Id, out StoryWords? words)) return null;
        return () => StoryPopup.Open(_kit, _open, [new OpenedStory(new ToldWords(words.Title, null, words.Text), story.Star, () => new StoryPicture(_kit, story.Picture, story.Cast), story.Cast.Count > 0) { Whole = StoryPicture.OrStandIn(_kit, story.Picture) }], 0);
    }
}

/// <summary>What of a life is shown.</summary>
internal enum MemorySpan { Year, Life, Greatest }

/// <param name="Year">It counts only for a year.</param>
internal sealed record MemoryChoice(MemorySpan Span, int Year, MemoryFilter Filter);
