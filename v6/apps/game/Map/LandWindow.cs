using Godot;
using Misfits.Game.Fort;
using Misfits.Game.Kit;

namespace Misfits.Game.Map;

/// <summary>A look at a land as it lies round a fort, without the fort.</summary>
internal sealed partial class LandWindow : Control
{
    private readonly KitTools _kit;
    private (string Land, string Season)? _shown;

    public LandWindow(KitTools kit) => (_kit, ClipContents, MouseFilter) = (kit, true, MouseFilterEnum.Ignore);

    /// <param name="land">Which kind of land: "forest".</param>
    public void Show(string land, string season)
    {
        if (_shown == (land, season)) return;
        _shown = (land, season);
        foreach (Node old in GetChildren()) old.QueueFree();
        float rest = Size.X / LandPlace.PageWide, scale = rest / LandPicture.Unit, sharpness = GetViewport().GetStretchTransform().Scale.X;
        SkyPicture sky = new(_kit.Pictures, _kit.Tables, new(season));
        LandPicture ground = new(_kit.Pictures, _kit.Tables, land, season, gateAt: 0);
        AddChild(sky);
        AddChild(ground);
        sky.Look(Size, sharpness);
        ground.Look(new(new(0, LandPicture.DownAt(0, rest, scale, Size)), scale), Size, sharpness);
    }
}
