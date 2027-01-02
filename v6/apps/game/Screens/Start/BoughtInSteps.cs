using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>The − and the + beside what is bought step by step.</summary>
internal sealed class StepSigns
{
    private StepForSale? _less, _more;

    public StepSigns(StartTools tools)
    {
        Less = new(tools.Kit, isMore: false, Line.Of("start/one-less"), () => tools.Does(_less!.Does));
        More = new(tools.Kit, isMore: true, Line.Of("start/one-more"), () => tools.Does(_more!.Does));
    }

    public StepSign Less { get; }
    public StepSign More { get; }

    /// <param name="first">Below this one the − doesn't go.</param>
    public void Show(Seq<StepForSale> steps, int first = 0)
    {
        int now = steps.ToList().FindIndex(step => step.IsNow);
        (_less, _more) = (now > first ? steps[now - 1] : null, now + 1 < steps.Count ? steps[now + 1] : null);
        Less.WhyNot = _less is null ? [Line.Of("start/least")] : [];
        More.WhyNot = _more is null ? [Line.Of("start/most")] : _more.IsTooDear ? [Line.Of("start/too-dear")] : [];
    }
}

/// <summary>One attribute of the person they make: its number with a − and a +, and at its foot what it costs or gives back.</summary>
internal sealed partial class AttributeCard : Control
{
    private const float Unit = PaintedPage.Unit;
    private readonly StepSigns _steps;
    private readonly Words _number, _price;
    private readonly PaintedPiece _dear = new("company/tag-red"), _back = new("company/tag-green");
    private readonly MainFrame _main = new();

    public AttributeCard(StartTools tools, AttributeForSale of)
    {
        _steps = new(tools);
        Icon sign = new(tools.Kit, Signs.Of(of.Attribute), null) { CustomMinimumSize = Vector2.Zero };
        _number = new("", TextSize.Key, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center };
        _price = new("", TextSize.Plain, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, Ink = Colours.OnDark };
        On(new PaintedPiece("company/attribute-card"), 0, 0, 160, 166);
        On(sign, 26, 12, 42, 42);
        On(new Words(tools.Kit, RolledAttributes.ShortOf(of.Attribute), TextSize.Strong, Weight.Heavy) { IsSign = true }, 72, 14, 76, 38);
        On(_number, 46, 49, 68, 54);
        On(_steps.Less, 10, 60, 42, 44);
        On(_steps.More, 108, 60, 42, 44);
        foreach (Control tag in new Control[] { _dear, _back }) On(tag, 44, 126, 72, 38);
        On(_price, 44, 126, 72, 34);
        On(_main, 0, 0, 160, 166);
        MouseFilter = MouseFilterEnum.Pass;
        this.Tells(tools.Kit, new(of.Name));
    }

    /// <param name="isMain">Their best skill hangs on it.</param>
    public void Show(AttributeForSale of, bool isMain)
    {
        _number.Text = Numbers.Rounded(of.Now);
        _steps.Show(of.Steps);
        (_dear.Visible, _back.Visible, _main.Visible) = (of.Price > 0, of.Price < 0, isMain);
        _price.Text = of.Price == 0 ? "" : Prices.Says(of.Price);
    }

    private void On(Control what, float x, float y, float wide, float high)
    {
        (what.Position, what.Size) = (new Vector2(x, y) * Unit, new Vector2(wide, high) * Unit);
        AddChild(what);
    }
}

/// <summary>The gold edge round what is theirs first of all: the best skill and its attribute.</summary>
internal sealed partial class MainFrame : Control
{
    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

    public override void _Draw()
    {
        Rect2 box = new Rect2(Vector2.Zero, Size).Grow(-5);
        DrawStyleBox(new StyleBoxFlat { DrawCenter = false, BorderColor = Colours.Ink }.With(8, 9), box.Grow(1));
        DrawStyleBox(new StyleBoxFlat { DrawCenter = false, BorderColor = Colours.Picked }.With(5, 8), box);
    }
}

file static class Edges
{
    public static StyleBoxFlat With(this StyleBoxFlat box, int wide, int round)
    {
        box.SetBorderWidthAll(wide);
        box.SetCornerRadiusAll(round);
        return box;
    }
}

/// <summary>A skill they have: its stars with a − and a +, and a can for taking it away. Without one, the row that leads to all there are.</summary>
internal sealed partial class SkillRow : Pressable
{
    private readonly Action _chooses;
    private readonly StepSigns _steps;
    private readonly PaintedSign _away;
    private readonly Icon _sign;
    private readonly Words _name, _choose;
    private readonly MainFrame _main = new();
    private SkillForSale? _of;
    private StarRow? _stars;

    public SkillRow(StartTools tools, Action chooses) : base(tools.Kit, () => { })
    {
        (_chooses, _steps, TextureFilter) = (chooses, new(tools), TextureFilterEnum.LinearWithMipmaps);
        _away = new(Kit, "trash", Line.Of("start/take-away"), () => tools.Does(_of!.Steps[0].Does));
        _sign = new(Kit, "buttons/do", null) { CustomMinimumSize = Vector2.Zero };
        _name = new("", TextSize.Strong, Weight.Heavy) { IsSign = true, GivesWay = true };
        _choose = new(Kit, Line.Of("start/choose-skill"), TextSize.Strong, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, Ink = Colours.Low };
        foreach (Control part in new Control[] { _sign, _name, _choose, _steps.Less, _steps.More, _away, _main }) AddChild(part);
        this.LaysOut(Lay);
    }

    /// <param name="of">None: here one is chosen.</param>
    public void Show(SkillForSale? of, bool isMain)
    {
        _of = of;
        _stars?.QueueFree();
        _stars = null;
        foreach (Control part in new Control[] { _sign, _name, _steps.Less, _steps.More, _away }) part.Visible = of is not null;
        (_choose.Visible, _main.Visible) = (of is null, of is not null && isMain);
        (FocusMode, MouseDefaultCursorShape) = of is null ? (FocusModeEnum.All, CursorShape.PointingHand) : (FocusModeEnum.None, CursorShape.Arrow);
        QueueRedraw();
        if (of is null)
        {
            Tip = null;
            return;
        }
        (_sign.Key, _name.Text, Tip) = ("icons/" + Signs.Of(of.Skill), Kit.Book.Say(of.Name), new(of.Name));
        // To have none of it is the can's.
        _steps.Show(of.Steps, first: 1);
        AddChild(_stars = new(of.Has ?? Star.Lowest));
        Lay();
    }

    protected override void Act()
    {
        if (_of is null) _chooses();
    }

    public override void _GuiInput(InputEvent happened)
    {
        if (_of is null) base._GuiInput(happened);
    }

    public override void _Draw()
    {
        (_of is null ? PaintedFrames.Empty : PaintedFrames.Slip).Draw(this, new(Vector2.Zero, Size), _of is null ? PaintedSign.LightOf(State) : null);
        DrawFocus(new(Vector2.Zero, Size));
    }

    private void Lay()
    {
        const float Unit = PaintedPage.Unit, Sign = 54 * Unit, Step = 42 * Unit, Away = 44 * Unit, Edge = 12;
        float right = Size.X - Edge - Away;
        (_sign.Position, _sign.Size) = (new(Edge, (Size.Y - Sign) / 2), new(Sign, Sign));
        (_away.Position, _away.Size) = (new(right, (Size.Y - Away) / 2), new(Away, Away));
        (_steps.More.Position, _steps.More.Size) = (new(right - Step - 10, (Size.Y - Step) / 2), new(Step, Step));
        (_steps.Less.Position, _steps.Less.Size) = (new(right - 2 * Step - 14, (Size.Y - Step) / 2), new(Step, Step));
        const float Name = 142 * Unit, Stars = 26;
        float left = Edge + Sign + 12;
        (_name.Position, _name.Size) = (new(left, 0), new(Name, Size.Y));
        if (_stars is not null) (_stars.Position, _stars.Size) = (new(left + Name + 4, (Size.Y - Stars) / 2), new(_steps.Less.Position.X - left - Name - 8, Stars));
        (_choose.Size, _main.Size) = (Size, Size);
    }
}
