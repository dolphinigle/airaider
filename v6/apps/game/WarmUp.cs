using Godot;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Session;

namespace Misfits.Game;

/// <summary>
/// Everything costs most the first time: fonts are opened, pieces printed, code made ready. Here it happens while the game starts, behind the ground,
/// so that no click pays for it.
/// </summary>
internal static class WarmUp
{
    private const int Times = 2, FramesEach = 2;

    /// <param name="own">The player's saves: their rows are warmed as well, if there are any.</param>
    public static async Task Of(Control main, KitTools kit, Saves own)
    {
        await Drawn.ReadAll();
        KitTools silent = kit with { Sound = _ => { } };
        OpenThings behind = new(new Control(), silent.Sound) { ProcessMode = Node.ProcessModeEnum.Disabled };
        main.AddChild(behind);
        main.MoveChild(behind, 0);
        SaveBoxes saves = new(silent, behind, own, _ => { }, TimeProvider.System);
        for (int time = 0; time < Times; time++)
        {
            behind.Open(new AllPieces(silent, isButtons: true), Layer.Page);
            behind.Open(new AllPieces(silent, isButtons: false), Layer.Page);
            MenuBox.Open(silent, behind, saves, new("", CanSave: true, _ => { }, () => { }));
            saves.OpenLoad(isInGame: true);
            for (int frame = 0; frame < FramesEach; frame++) await main.ToSignal(main.GetTree(), SceneTree.SignalName.ProcessFrame);
            behind.CloseAll();
        }
        behind.QueueFree();
    }
}
