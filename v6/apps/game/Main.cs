using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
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
        Toasts toasts = new();
        IMediaSource media = MediaHere.Open(out _);
        PictureLoader pictures = new(media, PictureLimits.Usual);
        SoundPlayer sounds = new(media);
        Phrasebook book = new(new Teller(Texts.Read(ContentHere.Folder, "en")), isStretched: asked.Contains("--long"));
        KitTools kit = new(book, pictures, tips, sound => sounds.Play(sound));

        string? piece = After(asked, Kit + "=");
        Control ground = new();
        OpenThings open = new(ground, kit.Sound);
        foreach (Node part in new Node[] { pictures, sounds, open, toasts, tips }) AddChild(part);
        MoveChild(GetNode("BuildNumber"), -1);
        GetNode<Label>("BuildNumber").Text = BuildNumber.Short;

        Saves saves = new(ProjectSettings.GlobalizePath("user://saves"));
        await WarmUp.Of(this, kit, media, saves);

        if (piece is not null) KitGallery.Open(this, kit, media, open, toasts, piece, After(asked, "--pictures="));
        else if (asked.Contains("--try")) KitTrial.Run(this, kit, open);
        else if (asked.Contains("--lag")) LagTest.Run(this, kit, media, open);
        else
        {
            SaveBoxes boxes = new(kit, open, saves, _ => { }, TimeProvider.System);
            void Menu() => MenuBox.Open(kit, open, boxes, new("", CanSave: false, _ => { }, open.CloseAll));
            open.EscapeOnGround += Menu;
            // Until there is a game to open, the ground is the fort made by hand (3.15 gives the true one).
            FortPage fort = new(kit, media, to =>
            {
                if (to == Goes.Menu) Menu();
                else toasts.Say(kit, Line.Of("fort-page/not-yet"), Tone.Plain);
            });
            fort.SetAnchorsPreset(LayoutPreset.FullRect);
            ground.AddChild(fort);
            fort.Show(HandMadeFort.Page());
        }
        // For release.sh: a finished build shows that it opens and has every picture it needs.
        while (asked.Contains("--once") && !pictures.IsComplete) await ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);
        GD.Print($"Fort Misfits {BuildNumber.Full} is open.");
        if (asked.Contains("--once")) GetTree().Quit();
        if (asked.Contains("--measure"))
            AddChild(new Measuring());
    }

    private static string? After(string[] asked, string option) => asked.FirstOrDefault(one => one.StartsWith(option, StringComparison.Ordinal))?[option.Length..];
}
