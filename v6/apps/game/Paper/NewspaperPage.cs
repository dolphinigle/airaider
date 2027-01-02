using Godot;
using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Paper.Year;
using Misfits.Game.Screens;
using Misfits.NewGame;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Paper;

/// <summary>What a newspaper needs of the game that is open.</summary>
/// <param name="Game">None while no game is open.</param>
/// <param name="Says">Somebody is heard.</param>
/// <param name="ToQuest">Closes the paper and shows the board with this one.</param>
/// <param name="ToYear">Opens the page of a whole year over it.</param>
/// <param name="Letters">What the retired write.</param>
/// <param name="ToLetter">Opens the whole letter of one of them over it.</param>
internal sealed record PaperTools(Func<Reading?> Game, PaperWords Words, PeopleWords People, Action<RemarkView, SpokenLine> Says, Action<Id<Quest>> ToQuest, Action<int> ToYear, RetirementWords Letters, Action<Id<Unit>> ToLetter)
{
    public string Company => Game()?.CompanyName() ?? "";
}

/// <summary>The newspaper, this week's or an old one. It is printed when its words are found, is put on the table and opened, and then one of those in it is heard.</summary>
internal sealed partial class NewspaperPage : Control, IOpenPage
{
    private readonly KitTools _kit;
    private readonly OpenThings _open;
    private readonly PaperTools _tools;
    private readonly Action _closes;
    private readonly int? _week;
    private NewspaperView? _view;
    private PaperTexts? _texts;
    private readonly Unfolding _table = new();
    private PaperSheet? _sheet;
    private Task<PaperTexts>? _coming;

    /// <param name="week">Of an old one. None: always the newest.</param>
    public NewspaperPage(KitTools kit, OpenThings open, PaperTools tools, Action closes, int? week = null)
    {
        (_kit, _open, _tools, _closes, _week) = (kit, open, tools, closes, week);
        AddChild(_table);
        Resized += Print;
    }

    /// <summary>With the first of the small news open. Only the gallery asks for it.</summary>
    internal bool OpensNews { get; init; }

    /// <summary>After so many seconds of its opening it stands still. Only the gallery asks for it.</summary>
    internal double? StandsAt { get; init; }

    public void Show(FortPageView fort, Forecast? coming)
    {
        if (_tools.Game() is not { } game) return;
        NewspaperView view = game.NewspaperView(_week ?? game.Week());
        if (view.Equals(_view)) return;
        (_view, _coming) = (view, Task.Run(PaperTexts.Of(game, view, _tools, _kit.Book)));
    }

    public bool StepBack() => false;

    public override void _Process(double delta)
    {
        if (_coming is not { IsCompleted: true } come) return;
        _coming = null;
        bool isFirst = _texts is null;
        // What can't be read is the fault of a broken file, and is seen where every fault is.
        _texts = come.GetAwaiter().GetResult();
        Print();
        if (!isFirst || _sheet is null) return;
        _table.Begin(StandsAt);
        if (OpensNews && _texts.News.Any(words => words is not null)) OpenNews(_texts.News.ToList().FindIndex(words => words is not null));
        else Speak();
    }

    /// <summary>One of those who say something, another each time it is opened.</summary>
    private void Speak()
    {
        (RemarkView By, SpokenLine Line)[] all = [.. _view!.Speakers().Where(says => _texts!.Said.ContainsKey(says.Remark)).Select(says => (says, _texts!.Said[says.Remark]))];
        if (all.Length > 0 && all[Random.Shared.Next(all.Length)] is var (by, line)) _tools.Says(by, line);
    }

    private void Print()
    {
        if (_view is null || _texts is null || Size.X <= 0) return;
        _sheet?.QueueFree();
        bool isNow = _week is null || _week == _tools.Game()?.Week();
        _sheet = new(_kit, _view, _texts, _tools.Company, isNow, new(_closes, _tools.ToQuest, OpenNews, OpenStory, OpenList, _tools.ToYear, _tools.ToLetter), Size);
        _table.Size = Size;
        _table.AddChild(_sheet);
    }

    private void OpenStory(FrontStory story) => Open(Stories().IndexOf(story));

    private void OpenNews(int number) => Open(Stories().Count + Told().IndexOf(number));

    private void OpenList(int from) => NewsList.Open(_kit, _open, [.. Told().OrderBy(number => number < from).Select(number => (_view!.News[number], _texts!.News[number]!, (Action)(() => OpenNews(number))))]);

    /// <summary>The week's stories one after the other, the front's first (D-1103 point 4692).</summary>
    private void Open(int at) => StoryPopup.Open(_kit, _open, [.. Stories().Select(Opened), .. Told().Select(Opened)], at, _tools.Says);

    private List<FrontStory> Stories() => [.. _view!.Front.Where(story => _texts!.Front.ContainsKey(story.Story.Id))];

    /// <summary>The places of the small news that have words.</summary>
    private List<int> Told() => [.. Enumerable.Range(0, _view!.News.Count).Where(number => _texts!.News[number] is not null)];

    private OpenedStory Opened(FrontStory story)
    {
        StoryWords words = _texts!.Front[story.Story.Id];
        return Opened(new(words.Title, null, words.Text), story.Star, story.Picture, story.Cast, story.Says) with
        {
            Did = [.. story.Did.Select(deed => PaperLine.Of(_kit, deed))],
            ToQuest = story.Quest is { } quest ? () => _tools.ToQuest(quest) : null,
        };
    }

    private OpenedStory Opened(int number)
    {
        (SmallNewsView news, SmallNewsWords words) = (_view!.News[number], _texts!.News[number]!);
        return Opened(new(words.Head, words.Title, words.Text), news.Star, news.Picture, news.Cast, news.Says);
    }

    private OpenedStory Opened(ToldWords words, Star star, string picture, Seq<CastView> cast, RemarkView? by) => new(words, star, () => new StoryPicture(_kit, picture, cast), cast.Count > 0)
    {
        Whole = StoryPicture.OrStandIn(_kit, picture),
        By = by,
        Says = by is null ? null : _texts!.Said.GetValueOrDefault(by.Remark),
    };
}
