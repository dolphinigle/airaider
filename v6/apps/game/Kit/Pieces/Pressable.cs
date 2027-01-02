using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Layers;
using Misfits.Views;

namespace Misfits.Game.Kit.Pieces;

public enum PressState { Rest, Under, Pressed, Impossible, Working }

/// <summary>
/// Everything that can be pressed, by pointer or by keys, behaves as this does: at rest, under the pointer, pressed, not possible with its reason, and
/// working while an answer is on its way. What it looks like is its own business.
/// </summary>
public abstract partial class Pressable : Control
{
    private readonly Action _does;
    private bool _isUnder, _isDown;

    protected Pressable(KitTools kit, Action does)
    {
        (Kit, _does) = (kit, does);
        FocusMode = FocusModeEnum.All;
        MouseDefaultCursorShape = CursorShape.PointingHand;
        MouseEntered += () => Hover(true);
        MouseExited += () => Hover(false);
        FocusEntered += QueueRedraw;
        FocusExited += QueueRedraw;
    }

    protected KitTools Kit { get; }
    protected virtual string PressSound => "click";

    /// <summary>What the pointer is told: the name of an icon that stands alone, or where a number comes from.</summary>
    public Tip? Tip { get; set; }

    /// <summary>The thing it opens: then the pointer is told what that is and does, worked out as it comes.</summary>
    public Topic? Is { get; set; }

    /// <summary>Why it can't be pressed now. Empty: it can.</summary>
    public Seq<Line> WhyNot { get; set { field = value; Changed(); } } = [];

    /// <summary>The answer to the last press is still being worked out.</summary>
    public bool IsWorking { get; set { field = value; Changed(); } }

    /// <summary>Shows one state for good. Only the page of all pieces asks for it.</summary>
    internal PressState? Shown { get; set { field = value; Changed(); } }

    public PressState State => Shown ?? (IsWorking ? PressState.Working : WhyNot.Count > 0 ? PressState.Impossible : _isDown ? PressState.Pressed : _isUnder ? PressState.Under : PressState.Rest);

    public void Press()
    {
        if (State == PressState.Working) return;
        if (WhyNot.Count > 0)
        {
            Kit.Sound("deny");
            return;
        }
        Kit.Sound(PressSound);
        Act();
    }

    /// <summary>It was pressed, and is dragged now: letting go is no press any more.</summary>
    public void LetGo()
    {
        _isDown = false;
        Kit.Tips.Hide(this);
        Changed();
    }

    /// <summary>What a press does. A row that is filled anew does it with whatever is in it then.</summary>
    protected virtual void Act() => _does();

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is InputEventMouseButton { ButtonIndex: MouseButton.Left } button)
        {
            bool wasDown = _isDown;
            _isDown = button.Pressed;
            Changed();
            AcceptEvent();
            if (wasDown && !button.Pressed && new Rect2(Vector2.Zero, Size).HasPoint(button.Position)) Press();
        }
        else if (happened.IsActionPressed("ui_accept"))
        {
            AcceptEvent();
            Press();
        }
    }

    // Not by _Notification: that would be called for everything that ever happens to every button.
    public override void _ExitTree() => Kit.Tips.Hide(this);

    /// <summary>Its state is another: what hangs on that is set anew.</summary>
    protected virtual void Changed() => QueueRedraw();

    /// <summary>The ring around what the keys stand on.</summary>
    protected void DrawFocus(Rect2 around)
    {
        if (HasFocus(true)) DrawRect(around.Grow(4), Colours.Focus, false, 3, true);
    }

    private void Hover(bool isUnder)
    {
        _isUnder = isUnder;
        if (isUnder && State != PressState.Impossible) Kit.Sound("hover");
        if (isUnder && TipNow() is { } tip) Kit.Tips.Show(Kit, tip, this);
        else Kit.Tips.Hide(this);
        Changed();
    }

    private Tip? TipNow()
    {
        if (WhyNot.Count == 0) return Is is { } thing ? Kit.Explains(thing) ?? Tip : Tip;
        Seq<TipRow> reasons = WhyNot.Select(why => new TipRow(why)).ToSeq();
        // What it is and does first, if it says so: that is what they ask, also of what they can't have.
        return Tip is { } tip ? tip with { Rows = [.. tip.Rows, .. reasons] } : new(WhyNot[0]) { Rows = reasons.Skip(1).ToSeq() };
    }
}
