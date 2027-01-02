using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>The land behind and under the fort, in its layers: the farther one is, the less it moves (docs/design/land-and-sky.md).</summary>
internal sealed partial class LandPicture : Node2D
{
    private const float DeepTop = 805, Pivot = 700, Endless = 12_000;
    /// <summary>So far to both sides of the Gate the land is painted, in its own units.</summary>
    public const float Reaches = LandPlace.Wide / 2 - 6;
    /// <summary>One of the land's units in the fort's: a storey has 91.</summary>
    public const float Unit = FortLayout.Storey / 91;
    /// <summary>The ground floor of the fort lies on this line of the page the land was laid out for.</summary>
    private const float FloorLine = 710.3f;
    /// <summary>At the widest view the page shows this much of the land.</summary>
    public const float WidestView = LandPlace.PageWide * Unit;
    private static readonly (string Name, float Share, Func<LandFiles, string?> FileOf)[] Layers = [("far", .12f, files => files.Far), ("middle", .3f, files => files.Middle), ("close", .5f, files => files.Close), ("front", 1, files => files.Front)];
    /// <summary>The mist before each layer: where on the page at rest it is thickest, how high it reaches, and how thick it is.</summary>
    private static readonly Dictionary<string, (float Foot, float High, float Thick)> Mists = new() { ["far"] = (300, 230, .8f), ["middle"] = (480, 190, .6f), ["close"] = (600, 150, .4f), ["one ground"] = (480, 190, .45f) };

    private readonly List<(Pass Pass, string Name, float Share)> _layers = [];
    private readonly List<(Mist Mist, float Share)> _mists = [];
    private readonly GroundPicture? _ground;
    private readonly GateLook _gate;
    private readonly float _gateAt;

    /// <param name="landName">Its folder among the lands: "forest".</param>
    /// <param name="gateAt">The middle of the fort's Gate, where the road ends.</param>
    public LandPicture(PictureLoader pictures, Tables tables, string landName, string season, float gateAt)
    {
        _gateAt = gateAt;
        LandTable all = LandTable.Of(tables);
        Land land = all.Lands[landName];
        _gate = all.GateView;
        LandFiles files = land.Seasons[season];
        if (files is { Ground: { } ground, Cutouts: { } cutouts })
        {
            // The ground's last row goes on below it, as far away as that row is.
            if (files.Under?.GetValueOrDefault("ground") is { } under) Add(pictures, "under", under.File, under.Top, land.GroundRows!.ShareOf(GroundRows.Last));
            AddChild(_ground = new(pictures, KeyOf(ground), KeyOf(cutouts), land.Standing(season), land.GroundRows!));
            Mist("one ground", GroundRows.Slope);
        }
        foreach ((string name, float share, Func<LandFiles, string?> fileOf) in Layers)
        {
            if (fileOf(files) is not { } file) continue;
            Add(pictures, name, file, LandPlace.Top, share, files.Under?.GetValueOrDefault(name));
            Mist(name, share);
        }
        if (land.Deep?.GetValueOrDefault(season) is { } deep) Add(pictures, "deep", deep, DeepTop, 1);
        // In units of the fort, and down to where the deep ground ends.
        Painted = new(_gateAt - Reaches * Unit, -Endless, 2 * Reaches * Unit, Endless + (DeepTop + land.DeepHeight - FloorLine) * Unit);

        void Mist(string before, float share)
        {
            if (!Mists.TryGetValue(before, out (float Foot, float High, float Thick) lies)) return;
            Mist mist = new(new Color(land.Mist.Colour) with { A = land.Mist.Strength * lies.Thick }, lies.Foot, lies.High);
            AddChild(mist);
            _mists.Add((mist, share));
        }
    }

    /// <summary>How far one can look.</summary>
    public Rect2 Painted { get; }

    /// <summary>From the fort's camera.</summary>
    public void Look(FortCamera camera, Vector2 page, float sharpness)
    {
        float rest = page.X / LandPlace.PageWide;
        // The line around which everything grows lies a little above the fort's floor.
        float pivot = camera.OnPage(Vector2.Zero, page).Y - camera.Scale * Unit * (FloorLine - Pivot);
        LandPlace place = new(page.X / 2, Pivot * rest, rest, camera.Scale * Unit / rest, (camera.Middle.X - _gateAt) / Unit, Pivot) { Sunk = pivot - Pivot * rest };
        _ground?.Look(place, sharpness);
        foreach ((Mist mist, float share) in _mists) mist.Look(place, share, page);
        foreach ((Pass pass, _, float share) in _layers) Lay(pass, place, share, page, sharpness);
    }

    /// <summary>The middle of the page in the fort's units, when the camera has gone so far down from rest.</summary>
    public static float DownAt(float down, float rest, float scale, Vector2 page) => (page.Y / 2 - (Pivot - down) * rest) / scale - (FloorLine - Pivot) * Unit;

    /// <summary>Through the Gate, which fills the page (land-and-sky.md, "The Gate view").</summary>
    public void LookThroughTheGate(int tier, Vector2 page, float sharpness)
    {
        float rest = page.X / LandPlace.PageWide;
        LandPlace place = new(page.X / 2, page.Y * _gate.FloorEndOf(tier) / LandPlace.PageHigh, rest, 1, 0, _gate.LandLine);
        _ground?.Look(place with { Size = _gate.Size["one ground"] }, sharpness);
        // As it was accepted there: everything in its own light.
        foreach ((Mist mist, _) in _mists) mist.Visible = false;
        foreach ((Pass pass, _, _) in _layers) pass.Modulate = Colors.White;
        _ground?.Modulate = Colors.White;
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

    private void Add(PictureLoader pictures, string name, string file, float top, float share, UnderLayer? under = null)
    {
        Pass pass = new(pictures, under is null ? [Lies(file, top)] : [Lies(under.File, under.Top), Lies(file, top)], null);
        pass.Modulate = LightOf(share);
        AddChild(pass);
        _layers.Add((pass, name, share));

        // The height follows from the picture; every one is laid out by its width.
        Stroke Lies(string of, float from) => new(KeyOf(of), new(LandPlace.Left, from, LandPlace.Wide, LandPlace.Wide * HeightFor(pictures, KeyOf(of))), false, Colors.White);
    }

    /// <summary>The nearer, the darker and the cooler, so that the fort stands out before it (point 4365).</summary>
    public static Color LightOf(float share) => Colors.White.Lerp(new(.62f, .6f, .68f), share * share);

    private static string KeyOf(string file) => $"land/{file[..file.LastIndexOf('.')]}";

    private static float HeightFor(PictureLoader pictures, string key)
    {
        using Picture picture = pictures.Show(key, .01f);
        return (float)picture.Size.Y / picture.Size.X;
    }
}
