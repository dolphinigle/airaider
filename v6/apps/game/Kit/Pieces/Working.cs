using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>
/// Something is being worked out. Small, it lies on the last answer, which stands until the new one is there; large, on a page that waits as a whole, it turns
/// over every now and then.
/// </summary>
public sealed partial class Working : Control
{
    private const double Rests = 1.4, Turns = .5;
    private readonly bool _isTurning;
    private readonly Icon _glass;

    public Working(KitTools kit, bool isWholePage)
    {
        _isTurning = isWholePage;
        _glass = new(kit, "time/grace-weeks", Line.Of("kit/working"), isWholePage ? IconSize.Huge : IconSize.Small);
        CustomMinimumSize = _glass.CustomMinimumSize;
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(_glass);
    }

    public override void _Ready()
    {
        _glass.Size = _glass.CustomMinimumSize;
        _glass.PivotOffset = _glass.Size / 2;
        if (!_isTurning) return;
        Tween turns = CreateTween().SetLoops();
        turns.TweenInterval(Rests);
        turns.TweenProperty(_glass, "rotation", MathF.PI, Turns).From(0f).SetTrans(Tween.TransitionType.Back).SetEase(Tween.EaseType.InOut);
    }
}
