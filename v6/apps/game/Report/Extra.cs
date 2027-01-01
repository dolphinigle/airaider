using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Report;

/// <summary>"…and 5 more": what had no room. All of it comes up beside the button, under the pointer for as long as it is there, pressed until the next press (point 2926).</summary>
internal sealed partial class MoreButton : Pressable
{
    public const float High = 44;
    private const float Side = 14;
    private readonly StyleBoxFlat _paper = new() { BorderColor = Colours.Low, AntiAliasing = true };

    /// <param name="all">Makes every one of them anew, those with room too.</param>
    /// <param name="wide">So wide the sheet with them may become.</param>
    public MoreButton(KitTools kit, int many, Extra extra, Func<IReadOnlyList<Control>> all, float wide = 640) : base(kit, () => { })
    {
        string says = kit.Book.Say(Line.Of("kit/more", ("many", Amount.Of(many))));
        (Size, _all, _wide, _extra) = (new(Words.WidthOf(says, TextSize.Plain, Weight.Heavy) + 2 * Side, High), all, wide, extra);
        _paper.SetBorderWidthAll(2);
        _paper.SetCornerRadiusAll(9);
        AddChild(new Words(says, TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, Size = Size });
        MouseEntered += () => extra.Show(this, _all(), _wide, stays: false);
        MouseExited += () => extra.Leave(this);
    }

    private readonly Func<IReadOnlyList<Control>> _all;
    private readonly float _wide;
    private readonly Extra _extra;

    protected override void Act() => _extra.Show(this, _all(), _wide, stays: true);

    protected override void Changed() => QueueRedraw();

    public override void _Draw()
    {
        _paper.BgColor = State == PressState.Rest ? Colours.Card : Colours.PickedCard;
        DrawStyleBox(_paper, new(Vector2.Zero, Size));
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>Where such a sheet comes up, over everything else of the page. One is open at a time.</summary>
internal sealed partial class Extra : Control
{
    private const float Edge = 22, Near = 16, Margin = 20, Above = 10;
    private Control? _sheet, _of;
    private bool _stays;

    public Extra() => MouseFilter = MouseFilterEnum.Ignore;

    public void Show(Control of, IReadOnlyList<Control> all, float wide, bool stays)
    {
        // Pressed a second time, it goes.
        bool closes = stays && _stays && _of == of;
        if (!stays && _stays) return;
        Close();
        if (closes) return;
        (_of, _stays) = (of, stays);
        AddChild(_sheet = Made(all, wide));
        Vector2 at = (of.GetGlobalRect().Position - GetGlobalRect().Position) / GetGlobalTransform().Scale;
        float x = Math.Clamp(at.X + of.Size.X - _sheet.Size.X, Margin, Size.X - _sheet.Size.X - Margin), y = at.Y - _sheet.Size.Y - Above;
        if (y < Margin) y = Math.Min(Size.Y - _sheet.Size.Y - Margin, at.Y + of.Size.Y + Above);
        _sheet.Position = new(x, Math.Max(Margin, y));
        // While it stays, a press anywhere else closes it.
        MouseFilter = stays ? MouseFilterEnum.Stop : MouseFilterEnum.Ignore;
    }

    /// <summary>The pointer has left the button.</summary>
    public void Leave(Control of)
    {
        if (_of == of && !_stays) Close();
    }

    /// <returns>False: nothing was open.</returns>
    public bool Close()
    {
        if (_sheet is null) return false;
        _sheet.QueueFree();
        (_sheet, _of, _stays, MouseFilter) = (null, null, false, MouseFilterEnum.Ignore);
        return true;
    }

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is InputEventMouseButton { Pressed: true } && Close()) AcceptEvent();
    }

    /// <summary>In rows, as many beside each other as there is room for.</summary>
    private static SheetOfAll Made(IReadOnlyList<Control> all, float wide)
    {
        SheetOfAll sheet = new();
        float x = Edge, y = Edge, row = 0, widest = 0;
        foreach (Control one in all)
        {
            if (x > Edge && x + one.Size.X > wide - Edge) (x, y, row) = (Edge, y + row + Near, 0);
            one.Position = new(x, y);
            sheet.AddChild(one);
            x += one.Size.X + Near;
            (row, widest) = (Math.Max(row, one.Size.Y), Math.Max(widest, x - Near));
        }
        sheet.Size = new(widest + Edge, y + row + Edge);
        return sheet;
    }

    private sealed partial class SheetOfAll : Control
    {
        private static readonly StyleBoxFlat Paper = MadePaper();

        public SheetOfAll() => MouseFilter = MouseFilterEnum.Stop;

        public override void _Draw() => DrawStyleBox(Paper, new(Vector2.Zero, Size));

        private static StyleBoxFlat MadePaper()
        {
            StyleBoxFlat paper = new() { BgColor = Colours.Card, BorderColor = Colours.Ink, ShadowColor = Colours.Dark, ShadowSize = 18, AntiAliasing = true };
            paper.SetBorderWidthAll(3);
            paper.SetCornerRadiusAll(12);
            return paper;
        }
    }
}
