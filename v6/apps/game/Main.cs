using Godot;
using Misfits.Content;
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
        OpenThings open = new(new Control(), kit.Sound);
        foreach (Node part in new Node[] { pictures, sounds, open, toasts, tips }) AddChild(part);
        MoveChild(GetNode("BuildNumber"), -1);
        GetNode<Label>("BuildNumber").Text = BuildNumber.Short;

        Saves saves = new(ProjectSettings.GlobalizePath("user://saves"));
        await WarmUp.Of(this, kit, saves);

        if (piece is not null) KitGallery.Open(this, kit, open, toasts, piece, After(asked, "--pictures="));
        else if (asked.Contains("--try")) KitTrial.Run(this, kit, open);
        else if (asked.Contains("--lag")) LagTest.Run(this, kit, open);
        else
        {
            SaveBoxes boxes = new(kit, open, saves, _ => { }, TimeProvider.System);
            // Until there is a game to open, Escape gives what works without one.
            open.EscapeOnGround += () => MenuBox.Open(kit, open, boxes, new("", CanSave: false, _ => { }, open.CloseAll));
        }
        GD.Print($"Fort Misfits {BuildNumber.Full} is open.");
        if (asked.Contains("--measure"))
            AddChild(new Measuring());
    }

    private static string? After(string[] asked, string option) => asked.FirstOrDefault(one => one.StartsWith(option, StringComparison.Ordinal))?[option.Length..];
}
