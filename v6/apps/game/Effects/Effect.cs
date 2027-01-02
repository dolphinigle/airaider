using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Effects;

/// <summary>Something to be shown: what, where and how strong.</summary>
/// <param name="Kind">A name of docs/design/particles.json.</param>
/// <param name="Place">Where, in the units of whoever holds the player.</param>
/// <param name="Centimetre">How long one of the people beside it is there. All sizes go by it.</param>
public sealed record Effect(string Kind, Rect2 Place, float Centimetre)
{
    /// <summary>Where in the place it begins. None: in the middle.</summary>
    public Vector2? Start { get; init; }
    /// <summary>None: that of its kind.</summary>
    public Color? Colour { get; init; }
    /// <summary>The light one that goes with it. None: nearly white.</summary>
    public Color? Pale { get; init; }
    public Strength Strength { get; init; } = Strength.Normal;
    /// <summary>How its light lives.</summary>
    public Glows Glows { get; init; } = Glows.Flickers;
    /// <summary>It stops by itself after so many seconds. None: when it is told to.</summary>
    public float? For { get; init; }
    /// <summary>It was there long before it was seen: a room's own fire.</summary>
    public bool IsLongThere { get; init; }
    /// <summary>To where its bits go instead, in degrees: away from a blow.</summary>
    public float? Way { get; init; }
    /// <summary>The painting it lies on, if what moves is painted there.</summary>
    public OnPainting? On { get; init; }
    /// <summary>Whatever its kind does all the while comes off at once: something is struck there.</summary>
    public bool IsStruck { get; init; }
    /// <summary>How hard a blow is: of what bursts there is so much more, and it is larger and flies farther.</summary>
    public float Force { get; init; } = 1;
    /// <summary>It is the blow that lands now, so it is shown however much there is already.</summary>
    public bool IsBlow { get; init; }
}

public enum Strength { Faint = 1, Normal, Bright }

public enum Glows { Flickers, Breathes, Steady }

/// <param name="Lies">Where the whole painting lies, in the same units as the effect's place.</param>
public sealed record OnPainting(Picture Picture, Rect2 Lies);
