using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Goods;

/// <summary>The middle of a good's popup: this week as one sum at the left, every use in two columns at the right, also those that are still to come.</summary>
internal sealed partial class GoodFacts : Control
{
    private const float WeekWide = 460, UsesFrom = 504, Between = 22, Head = 42, KindHigh = 28, UseHigh = 60, Gap = 5, LeastLine = 32, MostLine = 50, LinesHigh = 340;
    private const int TilesInARow = 4, MostLines = 9;
    private static readonly Vector2 Tile = new(124, 124);
    private readonly KitTools _kit;
    private readonly Action<Key<Good>> _opens;

    public GoodFacts(KitTools kit, GoodPopupView view, float wide, Action<Key<Good>> opens)
    {
        (_kit, _opens, MouseFilter) = (kit, opens, MouseFilterEnum.Ignore);
        float week = LayWeek(view), uses = LayUses(view, wide - UsesFrom);
        CustomMinimumSize = new(wide, Math.Max(week, uses));
    }

    public static string SignOf(UseKind use) => use switch
    {
        UseKind.Morale => Signs.Numbers + "morale",
        UseKind.Terror => Signs.Numbers + "terror",
        UseKind.Toggle => Signs.Numbers + "effectiveness",
        UseKind.Made => "menus-and-layers/goods",
        UseKind.Quest => "menus-and-layers/quests",
        _ => "menus-and-layers/build",
    };

    private float LayWeek(GoodPopupView view)
    {
        HeadOf(Line.Of("fort-page/goods/this-week"), 0, WeekWide);
        float y = Head, high = Math.Clamp(LinesHigh / (Math.Min(view.Week.Count, MostLines) + 2), LeastLine, MostLine);
        GoodView good = view.Card.Good;
        if (view.Card.IsLocked || view.Week.Count == 0)
        {
            Sign(Signs.Of(view.Maker), new(0, y), 44, view.MakerTier is null);
            Put(() => new Words(_kit, view.MakerName, TextSize.Plain, Weight.Bold) { GivesWay = true, Ink = view.MakerTier is not null ? Colours.Ink : Colours.Faint }, new(56, y, WeekWide - 56, 44));
            y += 50;
        }
        foreach (WeekLineView line in Shown(view.Week))
        {
            if (line.Where is { } where) Sign(Signs.Of(where), new(0, y + 1), high - 2, isGrey: false);
            float wide = Words.WidthOf(Numbers.Change(line.HowMuch), TextSize.Strong, Weight.Heavy);
            Put(() => new Words(_kit, line.Says, TextSize.Plain, Weight.Bold) { GivesWay = true }, new(56, y, WeekWide - 56 - wide - 10, high));
            Put(() => new Words(Numbers.Change(line.HowMuch), TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Right, Ink = line.HowMuch > Amount.Zero ? Colours.Good : Colours.Bad }, new(WeekWide - wide - 2, y, wide + 2, high));
            y += high;
            // What it is made of stands under where it is made.
            if (line.HowMuch > Amount.Zero && line.Where == view.Maker) y = LayWays(view.Ways, y);
        }
        if (view.Card.IsLocked || view.Week.Count == 0) y = LayWays(view.Ways, y);
        if (view.Week.Count > 0)
        {
            Put(() => new ColorRect { Color = Colours.Ink }, new(0, y + 2, WeekWide, 3));
            Put(() => new Words(_kit, Line.Of("fort-page/goods/a-week"), TextSize.Plain, Weight.Heavy), new(56, y + 8, 200, 42));
            if (good.Weeks is { } weeks && weeks <= 10) Put(() => new Words(_kit, Line.Of("fort-page/goods/weeks-left", ("weeks", Amount.Of(weeks))), TextSize.Small, Weight.Bold) { Ink = good.RunsLow || good.IsShort ? Colours.Bad : Colours.Low }, new(200, y + 8, 150, 42));
            Put(() => new Words(good.Change == Amount.Zero ? Numbers.Rounded(Amount.Zero) : Numbers.Change(good.Change), TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Right, Ink = good.Change > Amount.Zero ? Colours.Good : good.Change < Amount.Zero ? Colours.Bad : Colours.Ink }, new(WeekWide - 110, y + 6, 110, 46));
            y += 54;
        }
        Sign(Signs.Of(new Key<Misfits.Fort.BuildingKind>("market")), new(4, y), 38, isGrey: false);
        Put(() => new Words(_kit, Line.Of("fort-page/goods/market-price"), TextSize.Plain, Weight.Bold) { GivesWay = true }, new(56, y, 260, 40));
        float price = Words.WidthOf(Numbers.Exact(view.Price), TextSize.Plain, Weight.Heavy);
        Put(() => new Words(Numbers.Exact(view.Price), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Right }, new(WeekWide - price - 2, y, price + 2, 40));
        Sign(Signs.Numbers + "gold", new(WeekWide - price - 42, y + 2), 36, isGrey: false);
        return y + 44;
    }

    /// <summary>What no room is left for stands together in the last line.</summary>
    private static IEnumerable<WeekLineView> Shown(Seq<WeekLineView> week) => week.Count <= MostLines ? week
        : week.Take(MostLines - 1).Append(new(null, Line.Of("fort-page/goods/the-rest", ("many", Amount.Of(week.Count - MostLines + 1))), week.Skip(MostLines - 1).Aggregate(Amount.Zero, (sum, line) => sum + line.HowMuch)));

    /// <summary>"from" with its parts, and "or" between two ways.</summary>
    private float LayWays(Seq<Seq<Named<Good>>> ways, float y)
    {
        if (ways.Count == 0) return y;
        Put(Row, new(56, y, WeekWide - 56, 42));
        return y + 46;

        HBoxContainer Row()
        {
            HBoxContainer row = new();
            row.AddThemeConstantOverride("separation", 6);
            row.AddChild(new Words(_kit, Line.Of("fort-page/goods/from"), TextSize.Plain));
            foreach ((int at, Seq<Named<Good>> way) in ways.Index())
            {
                if (at > 0) row.AddChild(new Words(_kit, Line.Of("fort-page/goods/or"), TextSize.Small));
                foreach (Named<Good> part in way) row.AddChild(new SmallGood(_kit, part, () => _opens(part.Key)));
            }
            return row;
        }
    }

    private float LayUses(GoodPopupView view, float wide)
    {
        HeadOf(Line.Of("fort-page/goods/what-it-does"), UsesFrom, wide);
        float column = (wide - Between) / 2;
        List<(Func<Control> Make, float High, bool IsHead)> all = [];
        foreach (IGrouping<int, UseView> kind in view.Uses.GroupBy(use => use.Kind switch { UseKind.Morale or UseKind.Terror => 0, UseKind.Toggle => 1, UseKind.Quest => 2, _ => 3 }).OrderBy(kind => kind.Key))
        {
            Line name = kind.Key switch { 0 => Line.Of("fort-page/goods/needs"), 1 => Line.Of("fort-page/goods/toggles"), 2 => Line.Of("fort-page/goods/taken-along"), _ => Line.Of("fort-page/goods/made-into") };
            all.Add((() => Small(name), KindHigh, true));
            if (kind.Key < 3) all.AddRange(kind.Select(use => ((Func<Control>)(() => new UseRow(_kit, use, new(column, UseHigh - Gap))), UseHigh, false)));
            else all.AddRange(kind.Chunk(TilesInARow).Select(row => ((Func<Control>)(() => Row(row)), Tile.Y + Gap, false)));
        }
        if (view.BuildsTiers.Count > 0)
        {
            all.Add((() => Small(Line.Of("fort-page/goods/building")), KindHigh, true));
            all.Add((() => new BuildsRow(_kit, view.BuildsTiers, new(column, UseHigh - Gap)), UseHigh, false));
        }
        float high = Lowest(all);
        (float x, float y) = (UsesFrom, Head);
        foreach ((int at, (Func<Control> make, float tall, bool isHead)) in all.Index())
        {
            if (x == UsesFrom && y > Head && y + tall + (isHead && at + 1 < all.Count ? all[at + 1].High : 0) > Head + high) (x, y) = (UsesFrom + column + Between, Head);
            Put(make, new(x, y, column, tall));
            y += tall;
        }
        return Head + high;

        Words Small(Line says) => new(_kit, says, TextSize.Small, Weight.Bold) { Ink = Colours.Low };
        Control Row(UseView[] uses)
        {
            Control row = new() { MouseFilter = MouseFilterEnum.Ignore };
            foreach ((int at, UseView use) in uses.Index()) row.AddChild(new MadeTile(_kit, use, Tile, () => _opens(use.Into!.Value)) { Position = new(at * (Tile.X + 8), 0) });
            return row;
        }
    }

    /// <summary>The least height at which the second column is no longer than the first. A heading never stands alone at the end.</summary>
    private static float Lowest(List<(Func<Control> Make, float High, bool IsHead)> all)
    {
        float whole = all.Sum(one => one.High), first = 0, best = whole;
        for (int at = 0; at < all.Count; at++)
        {
            first += all[at].High;
            if (!all[at].IsHead) best = Math.Min(best, Math.Max(first, whole - first));
        }
        return best;
    }

    private void HeadOf(Line says, float x, float wide)
    {
        Put(() => new Words(_kit, says, TextSize.Plain, Weight.Heavy) { Ink = Colours.Low }, new(x, 0, wide, 32));
        Put(() => new ColorRect { Color = Colours.Low with { A = .6f } }, new(x, 34, wide, 2));
    }

    private void Sign(string icon, Vector2 at, float side, bool isGrey) => Put(() => new Icon(_kit, icon, null) { IsGrey = isGrey }, new(at, new(side, side)));

    /// <summary>Where each thing stands is known before it is made: so the popup has its size at once, and what is on it comes one after the other.</summary>
    private void Put(Func<Control> make, Rect2 where) => _kit.Turns.Take(this, () =>
    {
        Control part = make();
        part.CustomMinimumSize = Vector2.Zero;
        if (part is ColorRect) part.MouseFilter = MouseFilterEnum.Ignore;
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    });
}

/// <summary>A good as its picture alone, to be opened.</summary>
internal sealed partial class SmallGood : Pressable
{
    public SmallGood(KitTools kit, Named<Good> good, Action opens) : base(kit, opens)
    {
        (CustomMinimumSize, Tip) = (new(40, 40), new(good.Name));
        AddChild(new Icon(kit, "goods/" + good.Key, null) { CustomMinimumSize = Vector2.Zero, Position = new(1, 1), Size = new(38, 38) });
    }

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colours.PickedCard);
        DrawFocus(new(Vector2.Zero, Size));
    }
}
