using Godot;
using Misfits.Game.Pictures;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The land behind and under the fort, in its layers: the farther one is, the less it moves (docs/design/land-and-sky.md).</summary>
internal sealed partial class LandPicture : Node2D
{
    private const float DeepTop = 805, Pivot = 700, Endless = 12_000;
    /// <summary>One of the land's units in the fort's: a storey has 91.</summary>
    public const float Unit = FortLayout.Storey / 91;
    /// <summary>The fort's floor lies on this line of the page the land was laid out for.</summary>
    private const float FloorLine = 716;
    private static readonly (string Name, float Share, Func<LandFiles, string?> FileOf)[] Layers = [("far", .12f, files => files.Far), ("middle", .3f, files => files.Middle), ("close", .5f, files => files.Close), ("front", 1, files => files.Front)];

    private readonly List<(Pass Pass, string Name, float Share)> _layers = [];
    private readonly GroundPicture? _ground;
    private readonly GateLook _gate;
    private readonly float _middle;

    /// <param name="middle">The fort's middle, where the road ends.</param>
    public LandPicture(PictureLoader pictures, Tables tables, FortView view, float middle)
    {
        _middle = middle;
        string season = view.Season.Name;
        LandTable all = LandTable.Of(tables);
        Land land = all.Lands[view.Land];
        _gate = all.GateView;
        LandFiles files = land.Seasons[season];
        if (files is { Ground: { } ground, Cutouts: { } cutouts })
            AddChild(_ground = new(pictures, KeyOf(ground), KeyOf(cutouts), land.Standing(season), land.GroundRows!));
        foreach ((string name, float share, Func<LandFiles, string?> fileOf) in Layers)
            if (fileOf(files) is { } file) Add(pictures, name, file, LandPlace.Top, share);
        if (land.Deep?.GetValueOrDefault(season) is { } deep) Add(pictures, "deep", deep, DeepTop, 1);
        // In units of the fort: the land is painted wider, but so far the palisade goes; and down to where the deep ground ends.
        Painted = new(middle - FortLayout.LandEnd, -Endless, FortLayout.LandEnd * 2, Endless + (DeepTop + land.DeepHeight - FloorLine) * Unit);
    }

    /// <summary>How far one can look.</summary>
    public Rect2 Painted { get; }

    /// <summary>From the fort's camera.</summary>
    public void Look(FortCamera camera, Vector2 page, float sharpness)
    {
        float rest = page.X / LandPlace.PageWide;
        // The line around which everything grows lies a little above the fort's floor.
        float pivot = camera.OnPage(Vector2.Zero, page).Y - camera.Scale * Unit * (FloorLine - Pivot);
        LandPlace place = new(page.X / 2, pivot, rest, camera.Scale * Unit / rest, (camera.Middle.X - _middle) / Unit, Pivot);
        _ground?.Look(place, sharpness);
        foreach ((Pass pass, _, float share) in _layers) Lay(pass, place, share, page, sharpness);
    }

    /// <summary>Through the Gate, which fills the page (land-and-sky.md, "The Gate view").</summary>
    public void LookThroughTheGate(int tier, Vector2 page, float sharpness)
    {
        float rest = page.X / LandPlace.PageWide;
        LandPlace place = new(page.X / 2, page.Y * _gate.FloorEndOf(tier) / LandPlace.PageHigh, rest, 1, 0, _gate.LandLine);
        _ground?.Look(place with { Size = _gate.Size["one ground"] }, sharpness);
        foreach ((Pass pass, string name, float share) in _layers)
        {
            pass.Visible = _gate.Size.TryGetValue(name, out float size);
            if (pass.Visible) Lay(pass, place with { Size = size }, share, page, sharpness);
        }
    }

    private static void Lay(Pass pass, LandPlace place, float share, Vector2 page, float sharpness)
    {
        float scale = place.ScaleOf(share);
        pass.Scale = new(scale, scale);
        pass.Position = place.Put(Vector2.Zero, share);
        pass.Look(new(-pass.Position / scale, page / scale), scale * sharpness);
    }

    private void Add(PictureLoader pictures, string name, string file, float top, float share)
    {
        string key = KeyOf(file);
        // The height follows from the picture; every one is laid out by its width.
        Pass pass = new(pictures, [new(key, new(LandPlace.Left, top, LandPlace.Wide, LandPlace.Wide * HeightFor(pictures, key)), false, Colors.White)], null);
        AddChild(pass);
        _layers.Add((pass, name, share));
    }

    private static string KeyOf(string file) => $"land/{file[..file.LastIndexOf('.')]}";

    private static float HeightFor(PictureLoader pictures, string key)
    {
        using Picture picture = pictures.Show(key, .01f);
        return (float)picture.Size.Y / picture.Size.X;
    }
}
