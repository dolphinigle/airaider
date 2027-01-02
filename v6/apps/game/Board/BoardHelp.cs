using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Sheet = Misfits.Game.Kit.Pieces.Sheet;

namespace Misfits.Game.Board;

/// <summary>
/// What the signs on a quest's notice mean (picture quest-10-help): one large notice, and a thin line from each of its parts to a few words. It opens by itself
/// when the board is opened for the first time in all the player's games, and again with the [?] of the board.
/// </summary>
internal sealed partial class BoardHelp : Control
{
    /// <summary>In the player's profile: it has been shown.</summary>
    public const string Shown = "help/quest-board";

    private const float Large = 1.3f, CardTop = 138, RowHigh = 44, Turns = 28;
    private static readonly Vector2 Whole = new(1500, 984);
    private readonly KitTools _kit;
    private readonly NoticeCard _card;
    private readonly Lines _lines = new() { Size = Whole };

    private BoardHelp(KitTools kit, Reading reading, float sharpness, WordButton goesOn)
    {
        (_kit, CustomMinimumSize) = (kit, Whole);
        QuestNotice notice = SampleNotice.Of(reading);
        _card = SampleNotice.Card(kit, reading, notice, Large, sharpness);
        _card.Position = new((Whole.X - NoticeCard.Whole.X * Large) / 2, CardTop);
        Lie(Says(Line.Of("board/help/title"), TextSize.Key, HorizontalAlignment.Center, isSign: true), new(200, 40, Whole.X - 400, 72));
        AddChild(_card);
        // Nothing of it is pressed: it only shows.
        Lie(new() { MouseFilter = MouseFilterEnum.Stop }, new(_card.Position, NoticeCard.Whole * Large));
        AddChild(_lines);
        Tells(NoticePart.Level, Line.Of("board/help/level"), 172, isLeft: true);
        Tells(NoticePart.Foes, Line.Of("board/help/foes", ("weak", notice.Enemy.WeakTo!.Name), ("resists", notice.Enemy.Resists!.Name)), 330, isLeft: true, lines: 2);
        Tells(NoticePart.Route, Line.Of("board/help/route"), 476, isLeft: true, lines: 2);
        Tells(NoticePart.Rewards, Line.Of("board/help/rewards"), 652, isLeft: true);
        Tells(NoticePart.Seats, Line.Of("board/help/seats"), 172, isLeft: false);
        Tells(NoticePart.Win, Line.Of("board/help/win"), 300, isLeft: false, lines: 2);
        Tells(NoticePart.Hurt, Line.Of("board/help/hurt"), 462, isLeft: false, lines: 2);
        Lie(Says(Line.Of("board/help/press"), TextSize.Title, HorizontalAlignment.Center), new(200, 790, Whole.X - 400, 60));
        Vector2 size = goesOn.GetCombinedMinimumSize().Max(new Vector2(320, 64));
        Lie(goesOn, new((Whole.X - size.X) / 2, 866, size.X, size.Y));
        Lie(new Ornament(kit, "map-frame"), new(Vector2.Zero, Whole));
    }

    public static void Open(KitTools kit, OpenThings open, Reading reading)
    {
        WordButton goesOn = new(kit, Line.Of("goals/continue"), open.CloseTop, Deed.Main, ButtonSize.Large);
        open.Open(new BoardHelp(kit, reading, open.GetViewport().GetStretchTransform().Scale.X, goesOn), Layer.Popup, goesOn);
    }

    public override void _Draw()
    {
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Sheet, Colours.Gilt);
        DrawStyleBox(look, new Rect2(Vector2.Zero, Whole).Grow(-8));
    }

    /// <summary>A few words beside the notice, and the line from them to its part.</summary>
    /// <param name="y">Where the words begin.</param>
    private void Tells(NoticePart part, Line says, float y, bool isLeft, int lines = 1)
    {
        const float Edge = 54, Away = 54;
        float wide = _card.Position.X - Edge - Away, from = isLeft ? Edge : Whole.X - Edge - wide;
        Words words = Says(says, TextSize.Heading, isLeft ? HorizontalAlignment.Right : HorizontalAlignment.Left, wraps: lines > 1);
        Lie(words, new(from, y, wide, lines * RowHigh));
        Vector2 begins = new(isLeft ? from + wide + 10 : from - 10, y + lines * RowHigh / 2), ends = _card.Position + _card.PointAt(part) * Large;
        _lines.All.Add([begins, new(isLeft ? Math.Min(begins.X + Turns, ends.X) : Math.Max(begins.X - Turns, ends.X), begins.Y), ends]);
    }

    private Words Says(Line says, TextSize size, HorizontalAlignment align, bool isSign = false, bool wraps = false) => new(_kit, says, size, Weight.Heavy) { Align = align, GivesWay = !wraps, Wraps = wraps, IsSign = isSign };

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }

    /// <summary>Dark lines with a light edge, so that they are seen on paper and picture alike, each with a dot at its end.</summary>
    private sealed partial class Lines : Control
    {
        public List<Vector2[]> All { get; } = [];

        public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

        public override void _Draw()
        {
            foreach ((float more, Color ink) in new[] { (5f, Colours.Card), (0f, Colours.Stamp.Darkened(.35f)) })
                foreach (Vector2[] line in All)
                {
                    DrawPolyline(line, ink, 4 + more, antialiased: true);
                    DrawCircle(line[^1], 8 + more / 2, ink, antialiased: true);
                }
        }
    }
}
