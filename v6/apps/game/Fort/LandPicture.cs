using System.Text.Json;
using Godot;
using Misfits.Game.Pictures;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>
/// The land behind and under the fort, in its layers: the farther one is, the less it moves (land-and-sky.md). For now the lands in layers and those of one
/// ground stand still in the same way; the ground that bends with its depth comes with everything that moves.
/// </summary>
internal sealed partial class LandPicture : Node2D
{
    private sealed record Land(Dictionary<string, Dictionary<string, string>> Seasons, Dictionary<string, string> Deep, float DeepHeight);

    /// <summary>A picture of a land is this many of the land's own units wide, and its corner lies here on the 1672 x 941 page it was laid out for.</summary>
    private const float Wide = 2332, Left = -325, Top = -47, DeepTop = 805, PageWide = 1672, PageMiddle = 836, Pivot = 700;
    /// <summary>One of the land's units in the fort's: a storey has 91.</summary>
    public const float Unit = FortLayout.Storey / 91;
    /// <summary>The fort's floor lies on this line of that page.</summary>
    private const float FloorLine = 716;
    private static readonly (string Name, float Share)[] Layers = [("far", .12f), ("ground", .3f), ("middle", .3f), ("close", .5f), ("front", 1)];

    private readonly List<(Pass Pass, float Share)> _layers = [];
    private readonly float _middle;

    /// <param name="middle">The fort's middle, where the road ends.</param>
    public LandPicture(PictureLoader pictures, Tables tables, FortView view, float middle)
    {
        _middle = middle;
        string season = view.Season.Name;
        Land land = Read(tables, view.Land);
        foreach ((string name, float share) in Layers)
            if (land.Seasons[season].TryGetValue(name, out string? file)) Add(pictures, file, Top, share);
        if (land.Deep.TryGetValue(season, out string? deep)) Add(pictures, deep, DeepTop, 1);
        // In units of the fort: the land is painted wider, but so far the palisade goes; and down to where the deep ground ends.
        Painted = new(middle - FortLayout.LandEnd, -Endless, FortLayout.LandEnd * 2, Endless + (DeepTop + land.DeepHeight - FloorLine) * Unit);
    }

    /// <summary>How far one can look.</summary>
    public Rect2 Painted { get; }

    private const float Endless = 12_000;

    public void Look(FortCamera camera, Vector2 page, float sharpness)
    {
        float rest = page.X / PageWide, zoom = camera.Scale * Unit / rest;
        // The line around which everything grows lies a little above the fort's floor.
        float pivot = camera.OnPage(Vector2.Zero, page).Y - camera.Scale * Unit * (FloorLine - Pivot);
        foreach ((Pass pass, float share) in _layers)
        {
            float scale = rest * (1 + (zoom - 1) * share);
            pass.Scale = new(scale, scale);
            pass.Position = new(page.X / 2 - scale * (PageMiddle + (camera.Middle.X - _middle) / Unit * share), pivot - scale * Pivot);
            pass.Look(new(-pass.Position / scale, page / scale), scale * sharpness);
        }
    }

    private void Add(PictureLoader pictures, string file, float top, float share)
    {
        string key = $"land/{file[..file.LastIndexOf('.')]}";
        // The height follows from the picture; every one is laid out by its width.
        Pass pass = new(pictures, [new(key, new(Left, top, Wide, Wide * HeightFor(pictures, key)), false, Colors.White)], null);
        AddChild(pass);
        _layers.Add((pass, share));
    }

    private static float HeightFor(PictureLoader pictures, string key)
    {
        using Picture picture = pictures.Show(key, .01f);
        return (float)picture.Size.Y / picture.Size.X;
    }

    private static Land Read(Tables tables, string land)
    {
        JsonElement row = tables.Read<JsonDocument>("places/lands").RootElement.GetProperty("lands").GetProperty(land);
        Dictionary<string, Dictionary<string, string>> seasons = [];
        foreach (JsonProperty season in row.GetProperty("seasons").EnumerateObject())
            seasons[season.Name] = season.Value.EnumerateObject().Where(layer => layer.Value.ValueKind == JsonValueKind.String).ToDictionary(layer => layer.Name, layer => layer.Value.GetString()!);
        Dictionary<string, string> deep = row.TryGetProperty("deep", out JsonElement under) ? under.EnumerateObject().ToDictionary(layer => layer.Name, layer => layer.Value.GetString()!) : [];
        return new(seasons, deep, row.TryGetProperty("deep_height", out JsonElement high) ? high.GetSingle() : 0);
    }
}
