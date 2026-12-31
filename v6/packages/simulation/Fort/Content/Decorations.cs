using Misfits.Core;

namespace Misfits.Fort;

/// <summary>In which part of the chest it lies.</summary>
public enum DecorationTab { Lights, FireAndWarmth, Plants, Water, Statues, Furniture, TreasuresAndWonders }

/// <summary>Something for the looks, won once and kept in every later game. It changes no number.</summary>
[Words("name", "text")]
public sealed record Decoration(Key<Decoration> Key, DecorationTab Tab) : IRow<Decoration>
{
    /// <summary>Won once, put up as often as one likes. All others are one of a kind.</summary>
    public bool IsUnlimited { get; init; }
    /// <summary>Slim enough for the front of a wall. In a room all of them can stand.</summary>
    public bool FitsWall { get; init; }
    /// <summary>The rooms it was made for. It may stand anywhere; there the chest shows it first.</summary>
    public Seq<Key<BuildingKind>> Suits { get; init; } = [];
    /// <summary>The sound it makes, by its key in the sound table.</summary>
    public string? Heard { get; init; }
}

public sealed record Win(Key<Decoration> Decoration) : Effect;
