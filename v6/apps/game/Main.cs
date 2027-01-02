using Godot;
using Misfits.Content;
using Misfits.Game.Effects;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Pictures;
using Misfits.Game.Measure;
using Misfits.Game.Screens;
using Misfits.Game.Sound;
using Misfits.Media;
using Misfits.Session;

namespace Misfits.Game;

/// <summary>The one place where the parts of the app are put together.</summary>
public sealed partial class Main : Control
{
    private const string Kit = "--kit";

    public override async void _Ready()
    {
        string[] asked = OS.GetCmdlineUserArgs();
        TipLayer tips = new();
        Turns turns = new();
        Toasts toasts = new();
        IMediaSource media = MediaHere.Open(out _);
        PictureLoader pictures = new(media, PictureLimits.Usual);
        SoundPlayer sounds = new(media);
        Phrasebook book = new(Teller.Of(ContentHere.Folder, "en"), isStretched: asked.Contains("--long"));
        KitTools kit = new(book, pictures, new(media), tips, turns, sound => sounds.Play(sound));

        string? piece = After(asked, Kit + "=");
        Control ground = new();
        OpenThings open = new(ground, kit.Sound);
        foreach (Node part in new Node[] { pictures, sounds, turns, open, toasts, tips }) AddChild(part);
        MoveChild(GetNode("BuildNumber"), -1);
        GetNode<Label>("BuildNumber").Text = BuildNumber.Short;

        Saves saves = new(ProjectSettings.GlobalizePath("user://saves"));
        await Shapes.Make();
        await WarmUp.Of(this, kit, saves);

        if (piece is not null) KitGallery.Open(this, kit, open, toasts, piece, After(asked, "--pictures="));
        else if (asked.Contains("--try")) KitTrial.Run(this, kit, open, After(asked, "--pictures="));
        else if (asked.Contains("--lag")) LagTest.Run(this, kit, open);
        else
        {
            OpenGame game = new(kit, open, toasts, ground, saves, ProjectSettings.GlobalizePath("user://"));
            AddChild(game);
            game.Sounds(sounds, media);
            game.ToTitle();
        }
        // For release.sh: a finished build shows that it opens and has every picture it needs.
        while (asked.Contains("--once") && !pictures.IsComplete) await ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);
        GD.Print($"Fort Misfits {BuildNumber.Full} is open.");
        if (asked.Contains("--once")) GetTree().Quit();
        if (asked.Contains("--measure"))
            AddChild(new Measuring());
    }

    // The last of all: what stood on it has closed by now.
    public override void _ExitTree() => Beside.Close();

    private static string? After(string[] asked, string option) => asked.FirstOrDefault(one => one.StartsWith(option, StringComparison.Ordinal))?[option.Length..];
}
