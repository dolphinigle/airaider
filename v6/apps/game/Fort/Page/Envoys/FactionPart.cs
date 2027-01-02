using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Envoys;

/// <summary>The open faction under the wagons: what they call us on their woodcut (points 3873 to 3878), how the favour changes, what is on its way, and the steps with what each gives.</summary>
internal sealed partial class FactionPart : Control
{
    /// <summary>So high it wants to be.</summary>
    public const float High = 506;
    private const float FactsHigh = 92, WaysHigh = 72, StepsHigh = 118, Gap = 8, Button = 44, PictureShape = 700f / 2172, Later = .42f;
    private sealed record Middle(float Left, float Right, float Height, string Ink);

    private readonly KitTools _kit;
    // They stay while the rest is laid anew: the forecast comes whenever it is ready, and a button that went under the pointer would swallow the press.
    private readonly SignButton _fewer, _more;
    private FactionView? _faction;

    public FactionPart(KitTools kit, Action<Command> does)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        AddChild(_fewer = new(kit, "minus", Line.Of("embassy/fewer"), () => { if (_faction?.Less is { } less) does(less); }, Button));
        AddChild(_more = new(kit, "plus", Line.Of("embassy/more"), () => { if (_faction?.More is { } more) does(more); }, Button));
    }

    public void Show(FactionView faction)
    {
        _faction = faction;
        foreach (Node old in GetChildren().Where(old => old != _fewer && old != _more)) old.QueueFree();
        float y = LayName(faction, Math.Min(Size.X * PictureShape, Size.Y - FactsHigh - WaysHigh - StepsHigh - 3 * Gap)) + Gap;
        LayFacts(faction, y);
        LayWays(faction, y + FactsHigh);
        LaySteps(faction, y + FactsHigh + WaysHigh);
    }

    private float LayName(FactionView faction, float high)
    {
        Middle middle = _kit.Tables.Read<Dictionary<string, Middle>>(FactionArt.Middles)[FactionArt.Short(faction.Key)];
        float wide = high / PictureShape, left = (Size.X - wide) / 2;
        Put(new PictureBox(_kit, FactionArt.Woodcut(faction.Key)) { Material = Woodcut.Ink }, new(left, 0, wide, high));
        const float Within = 10;
        Words name = new(_kit, faction.Step, TextSize.Title, Weight.Heavy) { IsSign = true, Ink = new(middle.Ink), Align = HorizontalAlignment.Center, Wraps = true };
        float room = wide * (middle.Right - middle.Left) - 2 * Within, says = name.HighAt(room);
        Put(name, new(left + wide * middle.Left + Within, Math.Max(0, (high * middle.Height - says) / 2), room, says));
        return high;
    }

    private void LayFacts(FactionView faction, float y)
    {
        Put(new Words(Numbers.Rounded(faction.Favour), TextSize.Key, Weight.Heavy) { Ink = faction.Favour < Amount.Zero ? Colours.Bad : Colours.Ink, GivesWay = true }, new(0, y, 132, FactsHigh));
        Put(new ChangeMark(TextSize.Heading) { Change = faction.Change }, new(140, y, 104, FactsHigh));
        Row(Line.Of("embassy/work"), faction.Made, y + 12);
        Row(Line.Of("embassy/fades"), -faction.Fades, y + 46);
        Icon wagon = Icon.OfPicture(_kit, FactionArt.Wagon(faction.Key), Line.Of("embassy/wagons"), new(Size.X - 232, y + 10, 72, 72));
        AddChild(wagon);
        Lie(_fewer, new(Size.X - 148, y + 24, Button, Button));
        _fewer.WhyNot = faction.Less is null ? [Line.Of("embassy/none-goes")] : [];
        Put(new Words($"{faction.Wagons}", TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true }, new(Size.X - 102, y + 24, 54, 44));
        Lie(_more, new(Size.X - 46, y + 24, Button, Button));
        _more.WhyNot = faction.More is null ? [Line.Of("embassy/all-go")] : [];

        void Row(Line says, Amount by, float at)
        {
            Put(new Words(_kit, says, TextSize.Plain, Weight.Bold) { GivesWay = true }, new(256, at, 90, 32));
            Put(new Words(Numbers.Change(by), TextSize.Plain, Weight.Heavy) { Ink = by < Amount.Zero ? Colours.Bad : by > Amount.Zero ? Colours.Good : Colours.Low }, new(350, at, 80, 32));
        }
    }

    /// <summary>What they send next and with whom they are at war, each with its weeks.</summary>
    private void LayWays(FactionView faction, float y)
    {
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore };
        row.AddThemeConstantOverride("separation", 46);
        if (faction.WeeksToGift is { } gift) row.AddChild(new WeeksTo(_kit, FactionArt.Sign(StepBrings.Gift), Line.Of("embassy/next-gift"), gift));
        if (faction.WeeksToSomebody is { } somebody) row.AddChild(new WeeksTo(_kit, FactionArt.Sign(StepBrings.Somebody), Line.Of("embassy/next-somebody"), somebody));
        if (faction.Between is { } between) row.AddChild(new WeeksTo(_kit, FactionArt.Sign(between.Kind), between.Name, between.Weeks, FactionArt.Seal(between.OtherThan(faction.Key).Key), between.OtherThan(faction.Key).Name));
        Put(row, new(0, y, Size.X, WaysHigh));
    }

    private void LaySteps(FactionView faction, float y)
    {
        float wide = Size.X / faction.Steps.Count;
        foreach ((int at, FavourStepView step) in faction.Steps.Index())
        {
            Put(new Step(_kit, step, faction), new(at * wide, y, wide, StepsHigh));
        }
    }

    private void Put(Control part, Rect2 where)
    {
        AddChild(part);
        Lie(part, where);
    }

    private static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);

    /// <summary>One of the steps: what it gives and how much favour it takes.</summary>
    private sealed partial class Step : Control
    {
        private readonly bool _isNow;
        private readonly Color _cloth;

        public Step(KitTools kit, FavourStepView step, FactionView faction)
        {
            (_isNow, _cloth, MouseFilter) = (step.IsNow, new(faction.Cloth), MouseFilterEnum.Stop);
            Icon sign = new(kit, FactionArt.Sign(step.Brings), null) { CustomMinimumSize = Vector2.Zero, Modulate = Colors.White with { A = step.IsReached ? 1 : Later } };
            Words from = new(Numbers.Rounded(step.From), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = step.IsNow ? new(faction.Edge) : step.IsReached ? Colours.Good : Colours.Low };
            AddChild(sign);
            AddChild(from);
            Resized += () =>
            {
                (sign.Position, sign.Size) = (new((Size.X - 62) / 2, 8), new(62, 62));
                (from.Position, from.Size) = (new(2, 74), new(Size.X - 4, 34));
                QueueRedraw();
            };
            this.Tells(kit, new Tip(step.Name, step.Brings switch
            {
                StepBrings.Quests => Line.Of("embassy/gives/quests"),
                StepBrings.Gift => Line.Of("embassy/gives/gift"),
                StepBrings.Somebody => Line.Of("embassy/gives/somebody", ("weeks", Amount.Of(step.Weeks ?? 0))),
                _ => Line.Of("embassy/gives/building", ("weeks", Amount.Of(step.Weeks ?? 0))),
            }));
        }

        public override void _Draw() { if (_isNow) Framed.Card(this, new Rect2(Vector2.Zero, Size).Grow(-2), _cloth, Colours.Ink); }
    }
}

/// <summary>Something that comes or goes on, and for how many weeks yet.</summary>
internal sealed partial class WeeksTo : HBoxContainer
{
    private const float Sign = 58, Glass = 36;

    /// <param name="with">The seal of whoever it is with.</param>
    public WeeksTo(KitTools kit, string sign, Line name, int weeks, string? with = null, Line? withName = null)
    {
        (MouseFilter, SizeFlagsVertical) = (MouseFilterEnum.Ignore, SizeFlags.ShrinkCenter);
        AddThemeConstantOverride("separation", 8);
        AddChild(new Icon(kit, sign, name) { CustomMinimumSize = new(Sign, Sign) });
        if (with is not null) AddChild(new Icon(kit, with, withName) { CustomMinimumSize = new(Sign, Sign) });
        AddChild(new Icon(kit, "time/weeks-left", Line.Of("embassy/weeks")) { CustomMinimumSize = new(Glass, Glass) });
        AddChild(new Words($"{weeks}", TextSize.Heading, Weight.Heavy));
    }
}
