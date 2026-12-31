using Godot;

namespace Misfits.Game;

/// <summary>The one place where the parts of the app are put together.</summary>
public sealed partial class Main : Control
{
    public override void _Ready()
    {
        GetNode<Label>("BuildNumber").Text = BuildNumber.Short;
        GD.Print($"Fort Misfits {BuildNumber.Full} is open.");
        if (OS.GetCmdlineUserArgs().Contains("--measure"))
            AddChild(new Measure.Measuring());
    }
}
