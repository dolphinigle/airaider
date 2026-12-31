using Godot;

namespace Misfits.Game;

/// <summary>The one place where the parts of the app are put together.</summary>
public sealed partial class Main : Control
{
    public override void _Ready() => GD.Print("Fort Misfits is open.");
}
