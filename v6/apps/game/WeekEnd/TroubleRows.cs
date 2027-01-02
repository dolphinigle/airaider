using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.WeekEnd;

/// <summary>Where the lines lead. Closing what they open comes back to them.</summary>
internal sealed record EndWeekWays(Playing Playing, Action<Goes> Goes, Action<Id<Unit>> Person);

/// <summary>Something that goes wrong in this week, on a line of its own: its sign, what it is, who or what it is about, and the button that mends it.</summary>
internal sealed partial class BigRow : Control
{
    public const float High = 146;
    private const float Sign = 84, Said = 98, SaidWide = 290, Things = 396, ButtonWide = 200, ButtonHigh = 84, Card = 104, Gap = 6;
    private const int Most = 3;
    private readonly KitTools _kit;
    private readonly EndWeekWays _ways;
    private readonly bool _isWorst;

    public BigRow(KitTools kit, BigTrouble what, EndWeekWays ways, float wide)
    {
        (_kit, _ways, Size, MouseFilter) = (kit, ways, new(wide, High), MouseFilterEnum.Ignore);
        _isWorst = what is BigTrouble.TooManyAtWork or BigTrouble.Leaves;
        switch (what)
        {
            case BigTrouble.TooManyAtWork over:
                Says("company-numbers/manpower", Line.Of("end-week/too-many", ("over", over.Over)), new Words(kit, Line.Of("end-week/must-be-fewer"), TextSize.Plain, Weight.Bold) { GivesWay = true });
                Leads(Line.Of("end-week/to-jobs"), () => ways.Goes(Goes.Jobs));
                Put(SignButton.Explaining(kit, Line.Of("manpower/explain"), () => ways.Goes(Goes.AboutManpower)), new(Things, (High - 48) / 2, 48, 48));
                break;
            case BigTrouble.Leaves leaves:
                Says("what-a-unit-is-or-does/leaves-this-week", leaves.Who.Count == 1 ? Line.Of("end-week/leaves", ("who", leaves.Who[0].Name)) : Line.Of("end-week/leave", ("many", Amount.Of(leaves.Who.Count))),
                    new Words(kit, Line.Of("end-week/too-long-without", ("need", leaves.Without)), TextSize.Plain, Weight.Bold) { GivesWay = true });
                int people = Math.Min(leaves.Who.Count, leaves.Missing.Count > 0 ? 2 : Most);
                Row([.. leaves.Who.Take(people).Select(Person), .. leaves.Missing.Take(Most - people).Select(Good)], leaves.Who.Count - people);
                Mends(leaves.Mend, "end-week/buy", Line.Of("end-week/look"), () => ways.Playing.Inside(leaves.Where));
                break;
            case BigTrouble.WithoutAJob idle:
                Says("what-a-unit-is-or-does/idle", Line.Of("end-week/idle", ("many", Amount.Of(idle.Who.Count))), null);
                Row([.. idle.Who.Take(Most).Select(Person)], idle.Who.Count - Most);
                Leads(Line.Of("end-week/give-jobs"), () => ways.Goes(Goes.Jobs));
                break;
            case BigTrouble.GoodsRunOut goods:
                Says("states-of-things-and-buildings/out-of-stock", goods.Goods.Count == 1 ? Line.Of("end-week/good-runs-out") : Line.Of("end-week/goods-run-out", ("many", Amount.Of(goods.Goods.Count))), goods.Morale > Amount.Zero ? Lost(goods.Morale) : null);
                Row([.. goods.Goods.Take(Most).Select(Good)], goods.Goods.Count - Most);
                Mends(goods.Mend, "end-week/buy", Line.Of("end-week/to-goods"), () => ways.Goes(Goes.Goods));
                break;
            case BigTrouble.TooLittleStored { Ahead: var hard }:
                Says("time/" + hard.Season, SeasonIn(hard), new Words(kit, FoodFor(hard), TextSize.Strong, Weight.Heavy) { Ink = Colours.Bad, GivesWay = true });
                Put(new Words(kit, hard.Stops, TextSize.Plain, Weight.Bold) { Wraps = true }, new(Things, 22, wide - ButtonWide - Things - 20, High - 44));
                Leads(Line.Of("end-week/to-goods"), () => ways.Goes(Goes.Goods));
                break;
            case BigTrouble.OutOfSeason stopped:
                Says(Signs.Of(stopped.Building), stopped.Who.Count > 0 ? Line.Of("end-week/make-nothing", ("many", Amount.Of(stopped.Who.Count))) : Line.Of("end-week/wasted"),
                    new Words(kit, Line.Of("end-week/nothing-grows-there", ("building", stopped.Name), ("season", stopped.Season)), TextSize.Plain, Weight.Bold) { GivesWay = true });
                Row([.. stopped.Who.Take(Most).Select(Person)], stopped.Who.Count - Most);
                Leads(Line.Of("end-week/look"), () => ways.Playing.Inside(stopped.Building));
                break;
            case BigTrouble.WorkIsWasted wasted:
                Says("states-of-things-and-buildings/needs-attention", Line.Of("end-week/wasted"), new Words(kit, Line.Of("end-week/no-tiles"), TextSize.Plain, Weight.Bold) { GivesWay = true });
                Row([.. wasted.Where.Take(Most).Select(There)], wasted.Where.Count - Most);
                Mends(wasted.Mend, "end-week/buy-tiles", default!, () => { });
                break;
        }
    }

    /// <summary>"Winter in 3 weeks".</summary>
    internal static Line SeasonIn(HardSeasonView hard) => hard.In == 1 ? Line.Of("end-week/hard/next-week", ("season", hard.Name)) : Line.Of("end-week/hard/in-weeks", ("season", hard.Name), ("weeks", Amount.Of(hard.In)));

    /// <summary>"18 / 28 food", in whole numbers, and never so that too little looks like enough.</summary>
    internal static Line FoodFor(HardSeasonView hard) => Line.Of("end-week/hard/food", ("has", Whole(hard.Has, up: false)), ("needs", Whole(hard.Needs, up: true)));

    private static Amount Whole(Amount of, bool up) => Amount.Of((int)((of.Hundredths + (up ? 99 : 0)) / 100));

    public override void _Draw()
    {
        if (_isWorst) DrawRect(new(-20, 0, Size.X + 20, High), Colours.Bad with { A = .16f });
        DrawRect(new(0, High - 1, Size.X, 2), Colours.Low with { A = .7f });
    }

    private void Says(string sign, Line what, Control? under)
    {
        Put(new Icon(_kit, sign, null), new(0, (High - Sign) / 2, Sign, Sign));
        Put(new Words(_kit, what, TextSize.Heading, Weight.Heavy) { Ink = Colours.Bad, GivesWay = true, Least = 18 }, new(Said, under is null ? High / 2 - 24 : High / 2 - 44, SaidWide, 48));
        if (under is not null) Put(under, new(Said, High / 2 + 4, SaidWide, 36));
    }

    private HBoxContainer Lost(Amount morale)
    {
        HBoxContainer row = new() { MouseFilter = MouseFilterEnum.Ignore };
        row.AddChild(new Icon(_kit, Signs.Numbers + "morale", Line.Of("end-week/morale-lost")) { CustomMinimumSize = new(36, 36) });
        row.AddChild(new Words(Numbers.Fine(-morale), TextSize.Strong, Weight.Heavy) { Ink = Colours.Bad });
        return row;
    }

    private void Row(Control[] things, int more)
    {
        float x = Things;
        foreach (Control thing in things)
        {
            Put(thing, new(x, (High - thing.Size.Y) / 2, thing.Size.X, thing.Size.Y));
            x += thing.Size.X + Gap;
        }
        if (more > 0) Put(new Words(Numbers.Change(Amount.Of(more)), TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(x + 2, High / 2 - 20, Size.X - ButtonWide - x - 8, 40));
    }

    private NamedCard Person(PersonView who) => new(_kit, who, () => _ways.Person(who.Unit), Card);

    private LackTile Good(GoodLacking good) => new(_kit, good, () => _ways.Playing.ShowsGood(good.Good.Key));

    private WastedTile There(WastedThere there) => new(_kit, there, () => _ways.Playing.Inside(there.Building));

    private void Mends(MendView? mend, string buys, Line otherwise, Action leads)
    {
        if (mend is null)
        {
            Leads(otherwise, leads);
            return;
        }
        DeedButton button = new(_kit, () => { if (mend.Does is { } does) _ways.Playing.Does(does); });
        button.Show(new(Line.Of(buys, ("many", Amount.Of(mend.HowMany))), null, "company-numbers/gold", Line.Of("people/gold", ("gold", mend.Price.HowMuch)), Deed.Main), mend.Does is null ? Lacks.Of([mend.Price]) : null);
        Put(button, new(Size.X - ButtonWide, (High - ButtonHigh) / 2, ButtonWide, ButtonHigh));
    }

    private void Leads(Line says, Action where) => Put(new WordButton(_kit, says, where, Deed.Main), new(Size.X - ButtonWide, (High - 68) / 2, ButtonWide, 68));

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }
}

/// <summary>A good there is too little of: what there is, and what is needed.</summary>
internal sealed partial class LackTile : Pressable
{
    private static readonly Vector2 Whole = new(100, 130);

    public LackTile(KitTools kit, GoodLacking good, Action opens) : base(kit, opens)
    {
        (CustomMinimumSize, Size) = (Whole, Whole);
        Tip = new(good.Good.Name);
        AddChild(new Icon(kit, "goods/" + good.Good.Key, null) { CustomMinimumSize = Vector2.Zero, Position = new(11, 8), Size = new(78, 78), MouseFilter = MouseFilterEnum.Ignore });
        AddChild(new Words($"{Numbers.Short(good.Has)}/{Numbers.Short(good.Needs)}", TextSize.Strong, Weight.Heavy)
        {
            CustomMinimumSize = Vector2.Zero,
            Position = new(5, 89),
            Size = new(Whole.X - 10, 34),
            Align = HorizontalAlignment.Center,
            GivesWay = true,
            Ink = Colours.Bad,
        });
    }

    public override void _Draw()
    {
        Framed.Card(this, new(Vector2.Zero, Size), State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, Colours.Low);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }
}

/// <summary>A building in which more work is done than there are tiles for.</summary>
internal sealed partial class WastedTile : Pressable
{
    private static readonly Vector2 Whole = new(92, 104);

    public WastedTile(KitTools kit, WastedThere there, Action opens) : base(kit, opens)
    {
        (CustomMinimumSize, Size) = (Whole, Whole);
        Tip = new(there.Name);
        AddChild(new Icon(kit, Signs.Of(there.Building), null) { CustomMinimumSize = Vector2.Zero, Position = new(12, 2), Size = new(68, 68), MouseFilter = MouseFilterEnum.Ignore });
        AddChild(new Words(Numbers.Fine(-there.Work), TextSize.Plain, Weight.Heavy) { CustomMinimumSize = Vector2.Zero, Position = new(4, 70), Size = new(44, 32), Align = HorizontalAlignment.Right, GivesWay = true, Ink = Colours.Bad });
        AddChild(new Icon(kit, "company-numbers/work", null) { CustomMinimumSize = Vector2.Zero, Position = new(52, 72), Size = new(28, 28), MouseFilter = MouseFilterEnum.Ignore });
    }

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) Framed.Card(this, new(Vector2.Zero, Size), Colours.PickedCard, Colours.Low);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }
}

/// <summary>A small trouble: the whole line is the button. What is only news has none.</summary>
internal sealed partial class SmallRow : Pressable
{
    public const float High = 76;
    private readonly bool _isNews, _isDone;

    public SmallRow(KitTools kit, SmallTrouble what, EndWeekWays ways, float wide) : base(kit, LeadsTo(what, ways) ?? (() => { }))
    {
        (CustomMinimumSize, Size) = (new(wide, High), new(wide, High));
        (_isNews, _isDone) = (what.IsNews, what is SmallTrouble.IsStored);
        if (_isNews) (MouseFilter, FocusMode) = (MouseFilterEnum.Ignore, FocusModeEnum.None);
        (string sign, Line says) = what switch
        {
            SmallTrouble.LessonWaits lesson => ("what-a-unit-is-or-does/teaching", lesson.Why),
            SmallTrouble.ThrallsSlip slip => ("company-numbers/control", Line.Of("end-week/slip", ("control", slip.Control), ("defiance", slip.Defiance))),
            SmallTrouble.WithoutACell cells => ("what-a-unit-is-or-does/captive", Line.Of("end-week/no-cell", ("many", Amount.Of(cells.HowMany)))),
            SmallTrouble.IsOnTheWay back => ("what-a-unit-is-or-does/on-vacation", Line.Of("mail-room/who-comes", ("who", new Somebody(back.Who.Unit)))),
            SmallTrouble.IsStored { Ahead: var hard } => ("time/" + hard.Season, BigRow.SeasonIn(hard)),
            _ => ("what-a-unit-is-or-does/wanted-by-a-side-quest", Line.Of("end-week/side-quest")),
        };
        Put(new Icon(kit, sign, null), new(10, 10, 56, 56));
        if (what is SmallTrouble.IsStored stored)
        {
            Put(new Words(kit, says, TextSize.Plain, Weight.Bold) { GivesWay = true }, new(76, 6, wide - 130, 32));
            Put(new Words(kit, BigRow.FoodFor(stored.Ahead), TextSize.Strong, Weight.Heavy) { Ink = Colours.High, GivesWay = true }, new(76, 36, wide - 130, 34));
            return;
        }
        if (what is not SmallTrouble.SideQuestEnds ends)
        {
            Put(new Words(kit, says, TextSize.Plain, Weight.Bold) { GivesWay = true }, new(76, 6, wide - 126, High - 12));
            return;
        }
        Put(new Words(kit, says, TextSize.Plain, Weight.Bold) { GivesWay = true }, new(76, 6, wide - 90, 32));
        float gold = Words.WidthOf(Numbers.Rounded(ends.Gold), TextSize.Strong, Weight.Heavy) + 4;
        Put(new Words(Numbers.Rounded(ends.Gold), TextSize.Strong, Weight.Heavy), new(wide - gold - 48, 36, gold, 34));
        Put(new Icon(kit, "company-numbers/gold", null), new(wide - 46, 36, 34, 34));
        if (ends.Good is { } good)
        {
            bool isThere = good.Lack <= Amount.Zero;
            Put(new Icon(kit, "goods/" + good.Good.Key, good.Good.Name), new(76, 36, 34, 34));
            Put(new Words(isThere ? Numbers.Rounded(good.Needs) : $"{Numbers.Rounded(good.Has)}/{Numbers.Rounded(good.Needs)}", TextSize.Strong, Weight.Heavy) { Ink = isThere ? Colours.High : Colours.Bad, GivesWay = true }, new(116, 36, 150, 34));
        }
        else if (ends.Skill is { } skill)
        {
            Put(new Icon(kit, Signs.Of(skill.Key), skill.Name), new(76, 36, 34, 34));
            Put(new Words($"{ends.Level}", TextSize.Strong, Weight.Heavy), new(116, 36, 80, 34));
        }
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        if (_isNews)
        {
            Framed.Stitched(this, box, Colors.Transparent, Colours.Low);
            if (_isDone) Drawn.Of("tick").Stamp(this, new(Size.X - 48, High / 2 - 17, 34, 34), Colours.Good);
            return;
        }
        Framed.Card(this, box, State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card, Colours.Low);
        Drawn.Of("then").Stamp(this, new(Size.X - 42, High / 2 - 12, 28, 24), Colours.High);
        DrawFocus(box.Grow(-4));
    }

    private static Action? LeadsTo(SmallTrouble what, EndWeekWays ways) => what switch
    {
        SmallTrouble.LessonWaits => () => ways.Goes(Goes.Teaching),
        SmallTrouble.ThrallsSlip => () => ways.Goes(Goes.Terror),
        SmallTrouble.WithoutACell => () => ways.Goes(Goes.Captives),
        SmallTrouble.IsOnTheWay => () => ways.Goes(Goes.MailRoom),
        _ => null,
    };

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size) = (where.Position, where.Size);
        if (part is not Icon { Says: not null }) part.MouseFilter = MouseFilterEnum.Ignore;
        AddChild(part);
    }
}
