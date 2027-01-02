using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>A goal is done (points 3069, 3074): under a garland its name, what it wins, and the goals that can be done now because of it. The company celebrates, and paper falls.</summary>
internal sealed partial class GoalDoneBox : Control
{
    private const float Wide = 1560, High = 940, Edge = 24, GarlandWide = 1480, SealTop = 236, Seal = 132, NameTop = 372, WinsTop = 450, CardsTop = 540, CardWide = 236, CardsHigh = 290, People = 300, PeopleHigh = 410, Foot = 84;
    private readonly KitTools _kit;
    private readonly GoalActions _acts;
    private readonly Func<GoalDoneView> _now;
    private readonly Control _opens = new() { MouseFilter = MouseFilterEnum.Ignore };

    private GoalDoneBox(KitTools kit, GoalActions acts, Func<GoalDoneView> now, WordButton goesOn)
    {
        (_kit, _acts, _now) = (kit, acts, now);
        CustomMinimumSize = new(Wide, High);
        GoalDoneView done = now();
        float garland = MathF.Round(GarlandWide * Printed.Of("garland").GetHeight() / Printed.Of("garland").GetWidth());
        Lie(new Woodcut("garland"), new((Wide - GarlandWide) / 2, Edge - 6, GarlandWide, garland));
        Lie(new FallingPaper(), new(8, 8, Wide - 16, High - 16));
        Lie(new Woodcut("cheer-left"), new(Edge, High - PeopleHigh - Edge, People, PeopleHigh));
        Lie(new Woodcut("cheer-right"), new(Wide - People - Edge, High - PeopleHigh - Edge, People, PeopleHigh));
        Lie(new WaxSeal(), new((Wide - Seal) / 2, SealTop, Seal, Seal));
        Lie(new Words(kit, done.Name, TextSize.Key, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true }, new(Wide / 2 - 560, NameTop, 1120, 72));
        LayWins(done);
        Lie(_opens, new(0, CardsTop, Wide, CardsHigh));
        LayOpens(done);
        Vector2 size = goesOn.GetCombinedMinimumSize().Max(new Vector2(280, 0));
        Lie(goesOn, new((Wide - size.X) / 2, High - Foot, size.X, size.Y));
    }

    public static GoalDoneBox Open(KitTools kit, OpenThings open, GoalActions acts, Func<GoalDoneView> now)
    {
        WordButton goesOn = new(kit, Line.Of("goals/continue"), open.CloseTop, Deed.Main, ButtonSize.Large);
        GoalDoneBox box = new(kit, acts, now, goesOn);
        open.Open(box, Layer.Dialog, goesOn);
        kit.Sound("pass");
        return box;
    }

    public override void _Draw()
    {
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Sheet, Colours.Gilt);
        look.SetBorderWidthAll(6);
        DrawStyleBox(look, new(Vector2.Zero, Size));
    }

    /// <summary>In one row under its name: the points, and the decoration if there is one.</summary>
    private void LayWins(GoalDoneView done)
    {
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore };
        row.AddThemeConstantOverride("separation", 14);
        row.AddChild(new StarPoints(_kit, $"+{done.Points}", TextSize.Title, 62) { SizeFlagsVertical = SizeFlags.ShrinkCenter });
        if (done.Wins is { } wins)
        {
            row.AddChild(new Control { CustomMinimumSize = new(20, 0) });
            row.AddChild(new PictureBox(_kit, "decorations/" + wins.Key) { CustomMinimumSize = new(76, 76), SizeFlagsVertical = SizeFlags.ShrinkCenter });
            row.AddChild(new Words(_kit, Line.Of("goals/wins", ("decoration", wins.Name)), TextSize.Strong, Weight.Bold) { SizeFlagsVertical = SizeFlags.ShrinkCenter });
        }
        Lie(row, new(Wide / 2 - 500, WinsTop, 1000, 80));
    }

    private void LayOpens(GoalDoneView done)
    {
        foreach (Node old in _opens.GetChildren()) old.QueueFree();
        float each = CardWide + 14, from = (Wide - done.Opens.Count * each + 14) / 2;
        foreach ((int at, GoalView goal) in done.Opens.AsEnumerable().Index())
        {
            _opens.AddChild(new NextGoal(_kit, goal, () => Turn(goal)) { Position = new(from + at * each, 0), Size = new(CardWide, CardsHigh) });
        }
    }

    private void Turn(GoalView goal)
    {
        if (goal.Turns is not { } turns) return;
        _acts.Does(turns);
        LayOpens(_now());
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }

    private sealed partial class WaxSeal : Control
    {
        public WaxSeal() => (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

        public override void _Draw()
        {
            DrawTextureRect(Printed.Of("wax-pale"), new(Vector2.Zero, Size), false, Colours.Stamp.Lightened(.18f));
            Drawn.Of("tick").Stamp(this, new Rect2(Vector2.Zero, Size).Grow(-Size.X * .27f), Colours.Card);
        }
    }

    /// <summary>A goal that is open now, with the line that says what it is about (point 3713).</summary>
    private sealed partial class NextGoal : Control
    {
        private const float In = 12, PictureHigh = 104;

        public NextGoal(KitTools kit, GoalView goal, Action turns)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            float inside = CardWide - 2 * In, button = (float)ButtonSize.Small;
            Words name = new(kit, goal.Name, TextSize.Plain, Weight.Heavy) { Wraps = true, Align = HorizontalAlignment.Center };
            float high = name.HighAt(inside), y = In + PictureHigh + 4;
            Put(GoalHead.WoodcutOf(kit, goal.Key), new(In, In, inside, PictureHigh));
            Put(name, new(In, y, inside, high));
            y += high + 2;
            if (goal.About is { } about) Put(new Words(kit, about, TextSize.Small) { Align = HorizontalAlignment.Center, GivesWay = true }, new(In, y, inside, CardsHigh - y - button - In - 4));
            WordButton list = new(kit, goal.IsFollowed ? Line.Of("goals/on-list") : goal.Turns is null ? Line.Of("goals/list-full-short") : Line.Of("goals/put-on"), turns, goal.IsFollowed ? Deed.Plain : Deed.Main, ButtonSize.Small)
            {
                WhyNot = goal.IsFollowed ? [Line.Of("goals/on-list")] : goal.Turns is null ? [Line.Of("goals/list-is-full")] : [],
            };
            Put(list, new(In, CardsHigh - In - button, inside, button));
        }

        public override void _Draw() => Framed.Card(this, new(Vector2.Zero, Size), Colours.Card, Colours.Ink);

        private void Put(Control part, Rect2 place)
        {
            (part.Position, part.Size) = (place.Position, place.Size);
            AddChild(part);
        }
    }
}
