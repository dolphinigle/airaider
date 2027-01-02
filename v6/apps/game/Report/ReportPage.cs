using Godot;
using Misfits.Core;
using Misfits.Content;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Report;

/// <summary>What the report needs of the game that is open.</summary>
/// <param name="Game">None while no game is open.</param>
/// <param name="Says">Somebody is heard.</param>
internal sealed record ReportTools(Func<Reading?> Game, PeopleWords People, Action<RemarkView, SpokenLine> Says);

/// <summary>What the week brought, on one sheet of paper over the dark fort (pictures screens/week-1-merc-company and week-2-thrall-company).</summary>
internal sealed partial class ReportPage : Control, IOpenPage
{
    private static readonly Vector2 Laid = new(1920, 1080), Rim = new(14, 12);
    private const float LeftAt = 40, MiddleAt = 554, RightAt = 1322, RightTop = 30, FirstVine = 502, SecondVine = 1272, VineTop = 28, VineHigh = 876, VineWide = 16, FootAt = 914, BoardAt = 1588, BoardWide = 292;
    private readonly KitTools _kit;
    private readonly ReportTools _tools;
    private readonly Line _onBoard;
    private readonly Action _goesOn;
    private WeekReportView? _report;
    private Task<ReportWords>? _coming;
    private Control? _sheet;
    private Extra? _extra;

    /// <param name="onBoard">What stands on the wooden board, which closes it.</param>
    public ReportPage(KitTools kit, ReportTools tools, Line onBoard, Action goesOn)
    {
        (_kit, _tools, _onBoard, _goesOn) = (kit, tools, onBoard, goesOn);
        Resized += Place;
    }

    public void Show(FortPageView fort, Forecast? coming)
    {
        // It tells of a week that is over: what the player does on the fort doesn't change it.
        if (_report is not null || _tools.Game() is not { } game || game.WeekReportView() is not { } report) return;
        (_report, _coming) = (report, Task.Run(ReportWords.Of(game, report, _tools.People)));
    }

    /// <summary>Escape leads on as the board does, so nothing of the week is missed.</summary>
    public bool StepBack()
    {
        if (_extra?.Close() != true) _goesOn();
        return true;
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Behind);
        Rect2 paper = new Rect2(Vector2.Zero, Size).GrowIndividual(-Rim.X, -Rim.Y, -Rim.X, -Rim.Y);
        DrawRect(paper.Grow(2), Colours.Ink);
        DrawRect(paper, Colours.Card);
    }

    public override void _Process(double delta)
    {
        if (_coming is not { IsCompleted: true } come) return;
        _coming = null;
        // What can't be read is the fault of a broken file, and is seen where every fault is.
        ReportWords words = come.GetAwaiter().GetResult();
        AddChild(_sheet = Sheet(_report!, words));
        Place();
        (RemarkView By, SpokenLine Line)[] all = [.. words.All.OrderBy(one => one.Key).Select(one => one.Value)];
        if (all.Length > 0 && all[Random.Shared.Next(all.Length)] is var (by, line)) _tools.Says(by, line);
    }

    private Control Sheet(WeekReportView report, ReportWords words)
    {
        Control sheet = new() { Size = Laid, MouseFilter = MouseFilterEnum.Ignore };
        _extra = new() { Size = Laid };
        foreach (float vine in new[] { FirstVine, SecondVine }) Put(new InkPiece("divider-down") { Material = Colours.FullInk }, new(vine - VineWide / 2, VineTop, VineWide, VineHigh));
        Put(new ReportLeft(_kit, report), new(LeftAt, 0, ReportLeft.Wide, Laid.Y));
        Put(new ReportMiddle(_kit, report, words, _extra), new(MiddleAt, 0, ReportMiddle.Wide, Laid.Y));
        Put(new ReportRight(_kit, report, words, _extra), new(RightAt, RightTop, ReportRight.Wide, ReportRight.High));
        Put(new MadeRow(_kit, report, _extra), new(MiddleAt, FootAt, MadeRow.Wide, MadeRow.High));
        WoodenBoard board = new(_kit, _onBoard, _goesOn, BoardWide);
        Put(board, new(new(BoardAt, FootAt + (MadeRow.High - board.CustomMinimumSize.Y) / 2), board.CustomMinimumSize));
        Put(_extra, new(Vector2.Zero, Laid));
        return sheet;

        void Put(Control part, Rect2 where)
        {
            (part.Position, part.Size) = (where.Position, where.Size);
            sheet.AddChild(part);
        }
    }

    /// <summary>It is laid out once; on a screen of another shape it lies in the middle of the paper.</summary>
    private void Place()
    {
        if (_sheet is not null) _sheet.Position = ((Size - Laid) / 2).Round();
        QueueRedraw();
    }
}
