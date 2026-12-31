using Godot;
using Misfits.Content;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;

namespace Misfits.Game;

/// <summary>The one place where the parts of the app are put together.</summary>
public sealed partial class Main : Control
{
    private const string Kit = "--kit";

    public override void _Ready()
    {
        string[] asked = OS.GetCmdlineUserArgs();
        TipLayer tips = new();
        Toasts toasts = new();
        // Until the sound player stands, the interface is silent.
        KitTools kit = new(new(new Teller(Texts.Read(ContentHere.Folder, "en")), isStretched: asked.Contains("--long")), tips, _ => { });

        string? piece = After(asked, Kit + "=");
        OpenThings open = new(piece is null ? new Control() : new AllPieces(kit), kit.Sound);
        foreach (Node part in new Node[] { open, toasts, tips }) AddChild(part);
        MoveChild(GetNode("BuildNumber"), -1);
        GetNode<Label>("BuildNumber").Text = BuildNumber.Short;

        if (piece is not null) KitGallery.Open(this, kit, open, toasts, piece, After(asked, "--pictures="));
        else
        {
            SaveBoxes saves = new(kit, open, new(ProjectSettings.GlobalizePath("user://saves")), _ => { }, TimeProvider.System);
            // Until there is a game to open, Escape gives what works without one.
            open.EscapeOnGround += () => MenuBox.Open(kit, open, saves, new("", CanSave: false, _ => { }, open.CloseAll));
        }
        GD.Print($"Fort Misfits {BuildNumber.Full} is open.");
        if (OS.GetCmdlineUserArgs().Contains("--measure"))
            AddChild(new Measure.Measuring());
    }

    private static string? After(string[] asked, string option) => asked.FirstOrDefault(one => one.StartsWith(option, StringComparison.Ordinal))?[option.Length..];
}
