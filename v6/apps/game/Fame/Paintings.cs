using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Prestige;
using Misfits.Views;

namespace Misfits.Game.Fame;

/// <summary>
/// The paintings of the fort, one for each tier that was reached (point 2394): the game takes them itself. They lie as files beside the saves, and a save only
/// knows what its own are called, so an older save that is played on again has its own.
/// </summary>
/// <param name="folder">Where the files lie.</param>
/// <param name="nameOf">What the open game calls the painting of a tier. None: it has none.</param>
internal sealed class Paintings(string folder, Func<Key<Tier>, string?> nameOf)
{
    private const float Wide = 1800, LongestWait = 6;
    private const float Likeness = .88f;
    private readonly Dictionary<string, Texture2D?> _hung = [];

    /// <summary>One that was asked for is there now.</summary>
    public event Action? Came;

    /// <summary>It was painted, whether it has come from the disk yet or not.</summary>
    public bool Has(Key<Tier> tier) => nameOf(tier) is not null;

    /// <summary>None: there is none, or it is still on its way from the disk.</summary>
    public Texture2D? Of(Key<Tier> tier)
    {
        if (nameOf(tier) is not { } name) return null;
        if (_hung.TryGetValue(name, out Texture2D? known)) return known;
        _hung[name] = null;
        Fetch(name);
        return null;
    }

    /// <summary>Paints the fort as it stands now, all of it, beside whatever else is going on.</summary>
    /// <returns>What the painting is called. None: there was nothing to be seen in time, or the file couldn't be written.</returns>
    public async Task<string?> Paint(Node on, KitTools kit, FortView fort)
    {
        // Without a screen there is nothing to be seen.
        if (DisplayServer.GetName() == "headless") return null;
        SubViewport easel = new() { Size = FramedPainting.CanvasOf(Wide), RenderTargetUpdateMode = SubViewport.UpdateMode.Disabled, GuiDisableInput = true };
        FortStage stage = new(kit) { ComesInTurns = true, Size = easel.Size };
        easel.AddChild(stage);
        on.AddChild(easel);
        try
        {
            if (!await stage.Show(fort)) return null;
            stage.ShowAll();
            ulong began = Time.GetTicksMsec();
            while (!(kit.Turns.IsIdle && kit.Pictures.IsComplete) && Time.GetTicksMsec() - began < LongestWait * 1000) await Frame();
            easel.RenderTargetUpdateMode = SubViewport.UpdateMode.Once;
            await Frame();
            await Frame();
            Image seen = easel.GetTexture().GetImage();
            string name = Guid.NewGuid().ToString("N");
            // The canvas is opaque, and as the file has it.
            bool isWritten = await Task.Run(() =>
            {
                Directory.CreateDirectory(folder);
                seen.Convert(Image.Format.Rgb8);
                seen.GenerateMipmaps();
                return seen.SaveWebp(FileOf(name), lossy: true, Likeness) == Error.Ok;
            });
            _hung[name] = ImageTexture.CreateFromImage(seen);
            return isWritten ? name : null;
        }
        finally { if (GodotObject.IsInstanceValid(easel)) easel.QueueFree(); }

        SignalAwaiter Frame() => on.ToSignal(on.GetTree(), SceneTree.SignalName.ProcessFrame);
    }

    private string FileOf(string name) => Path.Combine(folder, name + ".webp");

    private async void Fetch(string name)
    {
        Image? found = await Task.Run(() =>
        {
            if (!File.Exists(FileOf(name))) return null;
            Image image = Image.LoadFromFile(FileOf(name));
            image.GenerateMipmaps();
            return image;
        });
        if (found is null) return;
        _hung[name] = ImageTexture.CreateFromImage(found);
        Came?.Invoke();
    }
}
