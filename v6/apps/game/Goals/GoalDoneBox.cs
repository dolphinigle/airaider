using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Records;
using Misfits.Views;
using Sheet = Misfits.Game.Kit.Pieces.Sheet;

namespace Misfits.Game.Goals;

/// <summary>
/// A goal is done (points 3069, 4603, 4616): the sun rises before the garland, the seal is stamped down, its steps are ticked, what it gives falls in as loot
/// cards, and under "New Goals Unlocked:" lies what can be done now because of it. Every time and place is the accepted sample's.
/// </summary>
internal sealed partial class GoalDoneBox : Control
{
    private const float Wide = 1560, High = 960, Left = 340, Room = 880, StepsWide = 1120, StepsTop = 494, StepsHigh = 60, Seal = 126, LootGap = 22, PeopleHigh = 384, OpensHigh = 126;
    private const double Step = .05;
    private static readonly Vector2 Card = new(138, 172);
    private readonly KitTools _kit;
    private readonly Timeline _time = new();
    private readonly Swaying _swaying;

    private GoalDoneBox(KitTools kit, GoalDoneView done, Action<Key<Goal>> views, WordButton goesOn)
    {
        _kit = kit;
        ClipContents = true;
        DoneSteps steps = new(kit, done.Goal.Steps, StepsWide);
        Control opens = Opens(done, views);
        // The sample has two rows of steps and one of new goals; whatever a goal has more or less of makes the whole as much higher or lower.
        float more = Math.Max(0, steps.Size.Y - StepsHigh), high = High + more + opens.Size.Y - OpensHigh;
        CustomMinimumSize = new(Wide, high);
        Lie(_swaying = new Swaying(PeopleHigh), new(0, 0, Wide, high));
        WaxSeal seal = new();
        Lie(seal, new((Wide - Seal) / 2, 268, Seal, Seal));
        Words says = Middle(Line.Of("goals/done"), TextSize.Heading, Colours.Stamp), name = Middle(done.Goal.Name, TextSize.Key, Colours.Ink);
        Lie(says, new(Left, 394, Room, 34));
        Lie(name, new(Left - 120, 424, Room + 240, 66));
        Lie(steps, new((Wide - StepsWide) / 2, StepsTop, StepsWide, steps.Size.Y));
        LootCard[] loot = [.. GoalGains.Of(done.Goal).Select(gain => new LootCard(kit, gain, Card))];
        float from = (Wide - loot.Length * (Card.X + LootGap) + LootGap) / 2;
        foreach ((int at, LootCard card) in loot.Index()) Lie(card, new(new(from + at * (Card.X + LootGap), 560 + more), Card));
        Lie(opens, new(0, 738 + more, Wide, opens.Size.Y));
        Vector2 size = goesOn.GetCombinedMinimumSize().Max(new Vector2(280, 52));
        Lie(goesOn, new((Wide - size.X) / 2, high - size.Y - 24, size.X, size.Y));
        Plays(seal, [says, name], steps, loot, opens, goesOn);
    }

    /// <param name="views">Opens a goal's own card over this.</param>
    public static GoalDoneBox Open(KitTools kit, OpenThings open, GoalDoneView done, Action<Key<Goal>> views)
    {
        WordButton goesOn = new(kit, Line.Of("goals/continue"), open.CloseTop, Deed.Main, ButtonSize.Large);
        GoalDoneBox box = new(kit, done, views, goesOn);
        open.Open(box, Layer.Dialog, goesOn);
        return box;
    }

    public override void _Process(double delta) => Pass(delta);

    internal void Pass(double seconds)
    {
        // In small steps, however long it was: what flies goes from place to place.
        for (double left = seconds; left > 0; left -= Step)
        {
            _time.Pass(Math.Min(Step, left));
            _swaying.Show((float)_time.Now);
        }
    }

    public override void _Draw()
    {
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Sheet, Colours.Gilt);
        look.SetBorderWidthAll(6);
        DrawStyleBox(look, new(Vector2.Zero, Size));
    }

    private void Plays(WaxSeal seal, Words[] heads, DoneSteps steps, LootCard[] loot, Control opens, WordButton goesOn)
    {
        Hears(0, "f-horn");
        Hears(.33, "f-horn-2");
        Hears(.52, "thump");
        Hears(.7, "s-cheer");
        // It comes down hard from above, is pressed flat for a moment, and lies.
        Comes(seal, .4, .23, share => (seal.Modulate, seal.Scale, seal.Rotation) = (new(1, 1, 1, Math.Min(1, share * 2)), Vector2.One * (share < .82f ? Mathf.Lerp(2.6f, .9f, share * share / .67f) : Mathf.Lerp(.9f, 1, (share - .82f) / .18f)), -.42f * (1 - share)));
        foreach ((int at, Words head) in heads.Index())
            Comes(head, .56 + at * .06, .32, share => (head.Modulate, head.Scale) = (new(1, 1, 1, Math.Min(1, share * 2)), Vector2.One * (.7f + .3f * Curves.Springs(share))));
        foreach (int step in Enumerable.Range(0, steps.Many)) _time.Over(.82 + step * .09, .22, share => steps.Ticks(step, share));
        foreach ((int at, LootCard card) in loot.Index())
        {
            Vector2 lies = card.Position;
            Comes(card, 1.35 + at * .13, .48, share =>
            {
                float way = Curves.Springs(share);
                (card.Modulate, card.Position, card.Scale, card.Rotation) = (new(1, 1, 1, Math.Min(1, share * 2.5f)), lies - new Vector2(0, 260 * (1 - way)), Vector2.One * (.5f + .5f * way), -.17f * (1 - way));
            });
        }
        float down = opens.Position.Y;
        Comes(opens, 1.9, .3, share => (opens.Modulate, opens.Position) = (new(1, 1, 1, share), new(0, down + 24 * (1 - Curves.Lands(share)))));
        // Whoever is in a hurry can press it from the beginning, by a key or where it will stand.
        Comes(goesOn, 2.15, .25, share => goesOn.Modulate = new(1, 1, 1, share));
    }

    private void Hears(double at, string what) => _time.At(at, () => _kit.Sound("title/" + what));

    /// <summary>It can't be seen until its time has come.</summary>
    private void Comes(Control part, double at, double takes, Action<float> each)
    {
        (part.PivotOffset, part.Modulate) = (part.Size / 2, Colors.Transparent);
        _time.Over(at, takes, each);
    }

    private Words Middle(Line says, TextSize size, Color ink) => new(_kit, says, size, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = ink };

    /// <summary>Nothing opens: nothing stands there, not even its heading.</summary>
    private Control Opens(GoalDoneView done, Action<Key<Goal>> views)
    {
        Control all = new() { MouseFilter = MouseFilterEnum.Ignore };
        if (done.Opens.Count == 0) return all;
        Words heading = Middle(Line.Of("goals/opens"), TextSize.Strong, Colours.Ink);
        (heading.Position, heading.Size) = (new(Left, 0), new(Room, 32));
        all.AddChild(heading);
        // Two in a row, each high enough for a name of two lines: no name is ever cut off (D-1103 point 4747).
        const float Gap = 12, Most = 940;
        int many = done.Opens.Count, across = Math.Min(many, 2);
        Vector2 card = new(Math.Min(400, (Most + Gap) / across - Gap), 76);
        float from = (Wide - across * (card.X + Gap) + Gap) / 2;
        foreach ((int at, GoalView goal) in done.Opens.AsEnumerable().Index())
            all.AddChild(new NewGoal(_kit, goal, () => views(goal.Key), card) { Position = new(from + at % across * (card.X + Gap), 36 + at / across * (card.Y + 8)) });
        all.Size = new(Wide, 36 + (many + across - 1) / across * (card.Y + 8) + 6);
        return all;
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }

    /// <summary>A goal that is open now: its woodcut, its name, and the way to its card.</summary>
    private sealed partial class NewGoal : Control
    {
        private const float In = 7;

        public NewGoal(KitTools kit, GoalView goal, Action views, Vector2 size)
        {
            (MouseFilter, Size) = (MouseFilterEnum.Ignore, size);
            WordButton view = new(kit, Line.Of("goals/view"), views, Deed.Main, ButtonSize.Small);
            Vector2 button = view.GetCombinedMinimumSize();
            float picture = (size.Y - 2 * In) * 1.22f, left = In + picture + 8, right = size.X - In - 5 - button.X;
            Put(GoalHead.WoodcutOf(kit, goal.Key), new(In, In, picture, size.Y - 2 * In));
            Put(new Words(kit, goal.Name, TextSize.Plain, Weight.Heavy) { Wraps = true, GivesWay = true }, new(left, In, right - left - 8, size.Y - 2 * In));
            Put(view, new(new(right, (size.Y - button.Y) / 2), button));
        }

        public override void _Draw() => Framed.Card(this, new(Vector2.Zero, Size), Colours.Card, Colours.Ink);

        private void Put(Control part, Rect2 place)
        {
            (part.Position, part.Size) = (place.Position, place.Size);
            AddChild(part);
        }
    }
}
