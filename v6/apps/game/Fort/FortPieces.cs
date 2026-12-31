using System.Text.Json;
using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>One drawn piece: its size, and the point of it that sits on its place, in the fort's units (a room is 1440 x 720).</summary>
public readonly record struct FortPiece(string Key, Vector2 Size, Vector2 Foot);

/// <summary>The drawn pieces of one tier with what all tiers share (assets v6/fort, kit.json).</summary>
public sealed class FortPieces
{
    private sealed record Kit(Dictionary<string, float[]> Pieces, Dictionary<string, float[][][]>? Alive, Dictionary<string, float?[]>? Lips, Dictionary<string, float>? Tall, Dictionary<string, float>? Front, Dictionary<string, JsonElement>? Flags);

    private readonly string _own;
    private readonly Kit _tier, _shared;
    private readonly bool _hasSnow;

    public FortPieces(Tables tables, int tier, bool hasSnow)
    {
        (Tier, _own, _hasSnow) = (tier, $"t{tier}", hasSnow);
        (_tier, _shared) = (tables.Read<Kit>($"places/fort/{_own}"), tables.Read<Kit>("places/fort/shared"));
    }

    public int Tier { get; }

    /// <summary>Whether this tier has such a piece at all.</summary>
    public bool Has(string name) => _tier.Pieces.ContainsKey(name) || _shared.Pieces.ContainsKey(name);

    /// <summary>The piece under this name: the cellar's own below the ground, its snowy twin in winter.</summary>
    public FortPiece? Find(string name, bool isBelow = false)
    {
        string found = isBelow && _tier.Pieces.ContainsKey(name + "-below") ? name + "-below" : name;
        if (_hasSnow && !isBelow) found = Snowy(found) ?? found;
        if (_tier.Pieces.TryGetValue(found, out float[]? own)) return Piece($"fort/{_own}/{found}", own);
        return _shared.Pieces.TryGetValue(found, out float[]? shared) ? Piece($"fort/shared/{found}", shared) : null;
    }

    /// <summary>Which design of a roof it is, as the tables below name it.</summary>
    public string RoofName(string roof) => _hasSnow && _tier.Pieces.ContainsKey(roof + "w") ? roof + "w" : roof;

    /// <summary>How far the brackets at both ends of a roof reach; none where it leans on something.</summary>
    public (float? Left, float? Right) Lips(string roof) => _tier.Lips?.GetValueOrDefault(RoofName(roof)) is [var left, var right] ? (left, right) : (null, null);

    /// <summary>The lit windows of a roof: where, and how wide each one glows.</summary>
    public IEnumerable<(Vector2 At, float Wide)> Windows(string roof) => _tier.Alive?.GetValueOrDefault(RoofName(roof)) is [_, var windows, ..] ? windows.Select(at => (new Vector2(at[0], at[1]), at[2])) : [];

    /// <summary>The bare poles of a roof: the tip, and how high it is free; in the points of its picture.</summary>
    public IEnumerable<(Vector2 Tip, float High)> Poles(string roof) =>
        _tier.Flags?.TryGetValue(RoofName(roof), out JsonElement poles) == true && poles.ValueKind == JsonValueKind.Array ? poles.Deserialize<float[][]>()!.Select(at => (new Vector2(at[0], at[1]), at[2])) : [];

    /// <summary>The bare rod of a wall, in the points of its picture.</summary>
    public (float From, float To, float Down, Vector2 Whole)? Rod(string wall) =>
        _tier.Flags?.TryGetValue(wall, out JsonElement found) == true && found.GetProperty("rod").Deserialize<float[]>() is [var from, var to, var down] ? (from, to, down, Bare(wall).Size) : null;

    /// <summary>The piece as it is without snow: its height counts, not the snow's on top.</summary>
    public FortPiece Bare(string name) => _tier.Pieces.TryGetValue(name, out float[]? own) ? Piece(name, own) : Piece(name, _shared.Pieces[name]);

    /// <summary>How high a thing in the yard stands; a grown person is about 430.</summary>
    public float? Tall(string name) => _tier.Tall?.TryGetValue(name, out float tall) == true ? tall : null;

    /// <summary>How far in front of the floor's line the railing stands.</summary>
    public float RailAhead(int storey) => _tier.Front?[storey > 0 ? "above" : storey == 0 ? "ground" : "below"] ?? 10;

    // Worn and mended floors and railings all lie under the first one's snow.
    private string? Snowy(string name)
    {
        if (Has(name + "w")) return name + "w";
        string first = name.Contains("rail-r") ? name[..^1] + "0w" : name.StartsWith("deck-", StringComparison.Ordinal) || name.StartsWith("curb-", StringComparison.Ordinal) ? name[..^1] + "aw" : "";
        return first != "" && Has(first) ? first : null;
    }

    private static FortPiece Piece(string key, float[] of) => new(key, new(of[0], of[1]), new(of[2], of[3]));
}
