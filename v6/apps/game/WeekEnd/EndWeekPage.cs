using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Report;
using Misfits.Game.People;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Quests;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.WeekEnd;

/// <summary>
/// "End the week?" (pictures screens/end-week-1-busy and end-week-2-calm): one sheet over the dark fort, always with the same places. Left what goes wrong if
/// the week ends now, each with what mends it; right the quest that goes out, what the next week brings, and the board that ends it.
/// </summary>
internal sealed partial class EndWeekPage : Control, IOpenPage
{
    private const float Top = 70, Wide = 1620, High = 990, Strip = 54, Left = 92, LeftWide = 942, Right = 1066, RightWide = 482, RowsTop = 106, Foot = 24, SmallGap = 10;
    private const float PictureHigh = 244, Seal = 104, Card = 150, SoonAt = 676;
    private const int MostSmall = 6;
    private readonly KitTools _kit;
    private readonly EndWeekWays _ways;
    private readonly Func<Id<Quest>, QuestChance?> _chance;
    private readonly Action _ends;
    private readonly Control _sheet = new() { Size = new(Wide, High) };
    private readonly Control _left = new() { MouseFilter = MouseFilterEnum.Ignore }, _right = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Words _win, _hurt;
    private EndOfWeekView? _shown;
    private Key<Season>? _season;

    /// <param name="chance">None: it isn't known yet.</param>
    /// <param name="ends">The week begins to end.</param>
    public EndWeekPage(KitTools kit, EndWeekWays ways, Func<Id<Quest>, QuestChance?> chance, Action ends, Action closes)
    {
        (_kit, _ways, _chance, _ends) = (kit, ways, chance, ends);
        (_win, _hurt) = (Number(TextSize.Heading, Colours.Card, HorizontalAlignment.Center), Number(TextSize.Heading, Colours.Ink, HorizontalAlignment.Left));
        AddChild(_sheet);
        _sheet.Draw += () =>
        {
            _sheet.DrawRect(new Rect2(Vector2.Zero, _sheet.Size).Grow(3), Colours.Ink);
            _sheet.DrawRect(new(Vector2.Zero, _sheet.Size), Colours.Card);
            _sheet.DrawRect(new(Left, RowsTop - 2, LeftWide, 2), Colours.Low with { A = .7f });
        };
        foreach (bool isRight in new[] { false, true }) Lie(_sheet, new Carving(kit, new("carvings/dialogs/leaves", (int)Mood.Everyday, 3), Strip, isRight), new(isRight ? Wide - Strip : 0, 0, Strip, High));
        Lie(_sheet, _left, new(Left, 0, LeftWide, High));
        Lie(_sheet, _right, new(Right, 0, RightWide, High));
        Lie(_sheet, new SignButton(kit, "cross", Line.Of("kit/close"), closes, 52) { IsDark = true }, new(Wide - Strip - 66, 16, 52, 52));
    }

    public override void _Ready()
    {
        Resized += Place;
        Place();
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Behind);

    public void Show(FortPageView fort, Forecast? coming)
    {
        if (_ways.Playing.Game() is not { } game) return;
        _season = fort.Bar.Season;
        EndOfWeekView view = game.EndOfWeek(coming);
        if (view == _shown) return;
        _shown = view;
        LayLeft(view);
        LayRight(view);
    }

    public bool StepBack() => false;

    /// <summary>The chance is found beside the game, and comes when it is there.</summary>
    public override void _Process(double delta)
    {
        if (_shown?.Quest is not { IsReady: true } quest) return;
        QuestChance? chance = _chance(quest.Id);
        (_win.Text, _hurt.Text) = chance is null ? ("…", "…") : (NoticeCard.Percent(chance.Won), NoticeCard.Percent(chance.Hurt));
    }

    /// <summary>Enter is the page's main step (the keys: v6-screens.md).</summary>
    public override void _UnhandledKeyInput(InputEvent happened)
    {
        if (happened is not InputEventKey { Pressed: true, Echo: false, Keycode: Key.Enter or Key.KpEnter } || _shown?.Ends is null || !IsVisibleInTree()) return;
        GetViewport().SetInputAsHandled();
        _ends();
    }

    private void LayLeft(EndOfWeekView view)
    {
        Clear(_left);
        Lie(_left, new Words(_kit, Line.Of("end-week/title", ("week", Amount.Of(view.Week))), TextSize.Key, Weight.Heavy) { IsSign = true, GivesWay = true, Least = 24 }, new(0, 22, LeftWide, 74));
        float y = RowsTop;
        foreach (BigTrouble what in view.Big)
        {
            BigRow row = new(_kit, what, _ways, LeftWide) { Position = new(0, y) };
            _left.AddChild(row);
            y += BigRow.High;
        }
        if (view.Goodbyes.Count > 0)
        {
            _left.AddChild(new GoodbyeRow(_kit, view.Goodbyes, _ways, LeftWide) { Position = new(0, y) });
            y += GoodbyeRow.High;
        }
        y += 14;
        bool isMore = view.Small.Count > MostSmall;
        SmallTrouble[] small = [.. view.Small.Take(isMore ? MostSmall - 1 : MostSmall)];
        float half = (LeftWide - SmallGap) / 2;
        foreach ((int at, SmallTrouble what) in small.Index()) _left.AddChild(new SmallRow(_kit, what, _ways, half) { Position = new(at % 2 * (half + SmallGap), y + at / 2 * (SmallRow.High + 8)) });
        if (isMore) Lie(_left, new Words(_kit, Line.Of("end-week/more", ("many", Amount.Of(view.Small.Count - small.Length))), TextSize.Strong, Weight.Bold) { Ink = Colours.Faint }, new(half + 30, y + 2 * (SmallRow.High + 8), half - 30, SmallRow.High));
        y += (small.Length + (isMore ? 2 : 1)) / 2 * (SmallRow.High + 8);
        // A short list has the woodcut under it; with nothing on it, it says so.
        bool isWell = view.Big.Count == 0 && small.All(one => one.IsNews);
        if (isWell)
        {
            Lie(_left, new Words(_kit, view.Quest?.IsReady == true ? Line.Of("end-week/all-is-well") : Line.Of("end-week/nothing-else"), TextSize.Key, Weight.Heavy) { Ink = Colours.High, Align = HorizontalAlignment.Center }, new(0, y + 10, LeftWide, 80));
            y += 100;
        }
        const float LeastScene = 300;
        string scene = isWell ? "scene-gate" : "scene-dog";
        if (High - Foot - y >= LeastScene) Lie(_left, new Woodcut(scene), new(0, y + 10, LeftWide, High - Foot - y - 10));
    }

    private void LayRight(EndOfWeekView view)
    {
        _win.GetParent()?.RemoveChild(_win);
        _hurt.GetParent()?.RemoveChild(_hurt);
        Clear(_right);
        float y = 88;
        if (view.Quest is { } quest) y = Quest(quest, view.Squad, y);
        else
        {
            Lie(_right, new Icon(_kit, "menus-and-layers/quests", null), new(RightWide / 2 - 75, y + 40, 150, 150));
            Lie(_right, new Words(_kit, Line.Of("end-week/no-quest"), TextSize.Title, Weight.Heavy) { Ink = Colours.Bad, Align = HorizontalAlignment.Center, GivesWay = true }, new(0, y + 200, RightWide, 60));
            Lie(_right, new Words(_kit, Line.Of("end-week/on-board", ("many", Amount.Of(view.OnBoard))), TextSize.Plain, Weight.Bold) { Align = HorizontalAlignment.Center, GivesWay = true }, new(0, y + 262, RightWide, 36));
            Lie(_right, new WordButton(_kit, Line.Of("end-week/pick-quest"), () => _ways.Goes(Goes.Quests), Deed.Main, ButtonSize.Large), new(RightWide / 2 - 150, y + 316, 300, 68));
        }
        WoodenBoard board = new(_kit, Line.Of("end-week/end"), _ends, 430);
        if (view.Ends is null) board.WhyNot = [Line.Of("end-week/must-be-fewer")];
        Vector2 whole = board.CustomMinimumSize;
        float boardTop = High - Foot - whole.Y;
        Lie(_right, board, new(new((RightWide - whole.X) / 2, boardTop), whole));
        Rect2 soon = new(0, SoonAt, RightWide, boardTop - SoonAt - 10);
        switch (view.Next)
        {
            case null: Lie(_right, new Woodcut("scene-road"), soon); break;
            case SoonView.SeasonComes season: Soon("time/" + season.Season, Line.Of("end-week/next-week"), Line.Of("end-week/season-comes", ("season", season.Name)), Colours.Ink, season.Farm); break;
            case SoonView.TheyStrike strike: Soon("time/deadline-of-a-threat", Line.Of("end-week/nobody-meets-them"), strike.Called, Colours.Bad, null); break;
        }

        void Soon(string sign, Line small, Line large, Color ink, FieldsTurn? fields)
        {
            const float Strip = 120, Field = 76;
            foreach (float line in new[] { 0, Strip }) Lie(_right, new ColorRect { Color = Colours.Low with { A = .7f }, MouseFilter = MouseFilterEnum.Ignore }, new(0, soon.Position.Y + line, RightWide, 2));
            float wide = RightWide - 100 - (fields is null ? 0 : Field + 44);
            if (fields is { } farm)
            {
                Lie(_right, new Icon(_kit, Signs.Of(farm.Building), farm.Name), new(RightWide - Field - 34, soon.Position.Y + 22, Field, Field));
                Lie(_right, new TurnArrow(farm.BearsMore), new(RightWide - 30, soon.Position.Y + 48, 26, 26));
            }
            Lie(_right, new Icon(_kit, sign, null), new(0, soon.Position.Y + 18, 84, 84));
            Lie(_right, new Words(_kit, small, TextSize.Plain, Weight.Bold) { GivesWay = true }, new(100, soon.Position.Y + 18, wide, 34));
            Lie(_right, new Words(_kit, large, TextSize.Heading, Weight.Heavy) { Ink = ink, GivesWay = true }, new(100, soon.Position.Y + 52, wide, 48));
        }
    }

    private float Quest(QuestNotice quest, Seq<PersonView> squad, float y)
    {
        NoticePicture picture = new(_kit, quest.Enemy.Where, quest.Enemy.Drawn, _season!.Value, new(RightWide, PictureHigh), GetViewportTransform().Scale.X);
        Lie(_right, picture, new(0, y, RightWide, PictureHigh), keepsLeast: true);
        Lie(_right, new ColorRect { Color = Colours.Shade with { A = .72f }, MouseFilter = MouseFilterEnum.Ignore }, new(0, y + PictureHigh - 52, RightWide, 52));
        Lie(_right, new Words(_kit, quest.Called, TextSize.Heading, Weight.Heavy) { IsSign = true, Ink = Colours.OnDark, GivesWay = true }, new(14, y + PictureHigh - 52, RightWide - Seal - 26, 52));
        if (quest.IsReady)
        {
            Lie(_right, new Ornament(_kit, "win-seal"), new(RightWide - Seal + 8, y + PictureHigh - Seal * .84f, Seal, Seal));
            Lie(_right, _win, new(RightWide - Seal + 12, y + PictureHigh - Seal * .84f + Seal / 2 - 26, Seal - 8, 52));
        }
        y += PictureHigh + 18;
        Vector2 card = NamedCard.SizeFor(Card);
        foreach ((int at, PersonView who) in squad.Take(3).Index()) Lie(_right, new NamedCard(_kit, who, () => _ways.Person(who.Unit), Card), new(new(at * (Card + 16), y), card));
        if (!quest.IsReady) Lie(_right, new WordButton(_kit, Line.Of("end-week/fill-squad"), () => _ways.Goes(Goes.Quests), Deed.Main) { }, new(squad.Count * (Card + 16), y + card.Y / 2 - 30, RightWide - squad.Count * (Card + 16), 60));
        y += card.Y + 12;
        if (quest.IsReady)
        {
            Lie(_right, new Icon(_kit, "quest-and-route/injury-chance", Line.Of("board/injury")), new(0, y + 16, 50, 50));
            Lie(_right, _hurt, new(56, y + 18, 92, 46));
        }
        Lie(_right, new Icon(_kit, "company-numbers/gold", null), new(152, y + 16, 50, 50));
        Lie(_right, new Words(Numbers.Short(quest.Gold), TextSize.Heading, Weight.Heavy) { GivesWay = true }, new(208, y + 18, 104, 46));
        int prizes = Math.Min(2, quest.Loot.Count);
        foreach ((int at, LootView loot) in quest.Loot.Take(prizes).Index()) Lie(_right, new PrizeTile(_kit, loot), new(RightWide - (prizes - at) * (PrizeTile.Wide + 8) + 8, y, PrizeTile.Wide, PrizeTile.High));
        return y + PrizeTile.High;
    }

    /// <summary>Red and down: the fields bear less. Green and up: more.</summary>
    private sealed partial class TurnArrow(bool isMore) : Control
    {
        public override void _Draw() => Arrows.Draw(this, new(Vector2.Zero, Size), isMore ? Vector2.Up : Vector2.Down, isMore ? Colours.Good : Colours.Bad);
    }

    private static Words Number(TextSize size, Color ink, HorizontalAlignment align) => new("…", size, Weight.Heavy) { Ink = ink, Align = align, GivesWay = true };

    private static void Clear(Control place)
    {
        foreach (Node old in place.GetChildren()) old.QueueFree();
    }

    private void Place()
    {
        _sheet.Position = new(MathF.Round((Size.X - Wide) / 2), Top);
        QueueRedraw();
    }

    private static void Lie(Control on, Control part, Rect2 where, bool keepsLeast = false)
    {
        if (!keepsLeast && part is not Carving) part.CustomMinimumSize = Vector2.Zero;
        on.AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }
}
