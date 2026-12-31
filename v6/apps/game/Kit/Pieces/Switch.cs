using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>Something that is on or off.</summary>
public sealed partial class Switch : Pressable
{
    private const float Wide = 92, High = 42, Knob = 32;
    private readonly StrongBox _now;

    public Switch(KitTools kit, bool isOn, Action<bool> turned) : this(kit, new StrongBox { IsOn = isOn }, turned) { }

    private Switch(KitTools kit, StrongBox now, Action<bool> turned) : base(kit, () => { now.IsOn = !now.IsOn; turned(now.IsOn); })
    {
        _now = now;
        CustomMinimumSize = new(Wide, High);
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
    }

    public bool IsOn => _now.IsOn;
    protected override string PressSound => "toggle";

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, new(Wide, High));
        bool isPossible = State != PressState.Impossible;
        Print track = !isPossible ? Colours.Impossible : IsOn ? Colours.Deed with { Line = Colours.Ink } : Colours.Rest with { Ground = Colours.Sunk };
        Drawn.Of("switch").Print(this, box, State == PressState.Under ? track.Lighter() : track);
        float side = (High - Knob) / 2 + 1;
        Drawn.Of("knob").Print(this, new(IsOn ? Wide - side - Knob : side, (High - Knob) / 2, Knob, Knob), isPossible ? Colours.Rest : Colours.Impossible);
        DrawFocus(box);
    }

    // The press is given to the base before this object exists, so what it turns lies outside of it.
    private sealed class StrongBox { public bool IsOn; }
}
