using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens.Start;

/// <summary>A board that is part of the painted page: only its words are ours, and the light on it under the pointer.</summary>
internal sealed partial class PaintedPlate : Pressable
{
    private readonly Words _words;
    private readonly Rect2 _room;
    private readonly Color _ink;

    /// <param name="room">Where its words have room, within the board.</param>
    public PaintedPlate(KitTools kit, Line says, Action does, Rect2 room, Color ink, TextSize letters = TextSize.Title) : base(kit, does)
    {
        (_room, _ink) = (room, ink);
        AddChild(_words = new(kit, says, letters, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true });
    }

    protected override string PressSound => "confirm";

    public override void _Ready() => Changed();

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) DrawStyleBox(Light(State == PressState.Under ? .2f : .1f), new Rect2(Vector2.Zero, Size).Grow(-10));
        DrawFocus(new(Vector2.Zero, Size));
    }

    protected override void Changed()
    {
        QueueRedraw();
        if (_words is null) return;
        (_words.Position, _words.Size) = (_room.Position + new Vector2(0, State == PressState.Pressed ? 2 : 0), _room.Size);
        _words.Ink = State == PressState.Impossible ? _ink with { A = .45f } : _ink;
    }

    internal static StyleBoxFlat Light(float strength)
    {
        StyleBoxFlat light = new() { BgColor = new(1, .95f, .8f, strength), ShadowColor = new(1, .95f, .8f, strength / 2), ShadowSize = 8 };
        light.SetCornerRadiusAll(12);
        return light;
    }
}
