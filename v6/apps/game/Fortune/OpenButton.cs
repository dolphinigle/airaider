using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fortune;

/// <summary>The red board with its brass ends: what opens.</summary>
internal sealed partial class OpenButton : Pressable
{
    public static float HighAt(float wide) => MathF.Round(wide * Printed.Of("button-open").GetHeight() / Printed.Of("button-open").GetWidth());
    private readonly Words _words;

    public OpenButton(KitTools kit, Line says, Action does) : base(kit, does)
    {
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
        AddChild(_words = new(kit, says, TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, Ink = Colours.OnDark });
        Resized += Changed;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Changed();

    protected override string PressSound => "confirm";

    public override void _Draw()
    {
        Color light = State switch { PressState.Under => new(1.18f, 1.14f, 1.1f), PressState.Pressed => new(.84f, .84f, .84f), _ => Colors.White };
        DrawTextureRect(Printed.Of("button-open"), new(0, Down(), Size), false, light);
        DrawFocus(new(0, Down(), Size));
    }

    protected override void Changed()
    {
        base.Changed();
        // The base sets its state before there is anything inside.
        if (_words is not null) (_words.Position, _words.Size) = (new(0, Down()), Size);
    }

    private float Down() => State switch { PressState.Under => -1, PressState.Pressed => 2, _ => 0 };
}
