using Godot;

namespace Misfits.Game.Effects;

/// <summary>One part of how an effect looks.</summary>
public abstract record Part;

/// <summary>Small bits of one shape. Lengths are in centimetres of the people beside them, times in seconds.</summary>
/// <param name="Many">How many a second, or in a burst.</param>
public sealed record Bits(Shape Shape, float Many, Vector2 Life, Vector2 Size) : Part
{
    /// <summary>So many shapes lie one after the other.</summary>
    public int Shapes { get; init; } = 1;
    public Vector2 Speed { get; init; }
    /// <summary>To where, in degrees: 0 to the right, -90 up; and how far to both sides of it.</summary>
    public float Way { get; init; } = -90;
    public float Cone { get; init; } = 20;
    /// <summary>1: they end in the middle.</summary>
    public float Pull { get; init; }
    public float Weight { get; init; }
    public float Drag { get; init; }
    public float Sway { get; init; }
    /// <summary>They fall down on the lower edge of the place and hop.</summary>
    public bool Lands { get; init; }
    public float Grow { get; init; }
    public float Shrink { get; init; }
    public float Stretch { get; init; }
    public float Spin { get; init; }
    public bool IsUpright { get; init; }
    /// <summary>Where in the place they begin: from and to, 0 to 1. None: round its start.</summary>
    public Rect2? From { get; init; }
    /// <summary>How they look old, if otherwise than young.</summary>
    public Color? Old { get; init; }
    public float Strength { get; init; } = 1;
    /// <summary>1: it only adds light.</summary>
    public float Light { get; init; }
    public float Halo { get; init; }
    public float Hot { get; init; }
    public float Eaten { get; init; }
    public float Comes { get; init; } = .12f;
    /// <summary>All at once, and never again.</summary>
    public bool IsBurst { get; init; }
}

/// <summary>What is painted there moves by itself. Only on a painting.</summary>
/// <param name="Waver">How far, in centimetres.</param>
/// <param name="Rises">How fast, in centimetres a second.</param>
public sealed record Painted(float Waver, float Rises, float Grain) : Part
{
    /// <summary>Not only what is bright.</summary>
    public bool IsAll { get; init; }
    public float Flicker { get; init; }
}

/// <summary>A soft light round it.</summary>
/// <param name="Wide">How many times as wide as the place.</param>
public sealed record Shine(float Strength, float Wide) : Part
{
    public float Flicker { get; init; }
}

public sealed record Rays(float Strength) : Part;

/// <summary>Small lightning all over the place.</summary>
public sealed record Arcs(float Strength) : Part;

/// <summary>A star that shoots out where something strikes, and a ring that runs away from it.</summary>
/// <param name="Points">0: only the ring.</param>
public sealed record Burst(int Points, float Ring, float Seconds) : Part;

/// <summary>How a kind of effect looks: the names are those of docs/design/particles.json.</summary>
/// <param name="Colour">When the picture doesn't say another.</param>
/// <param name="On">What is laid over a painting that has it already: its fire is painted, so only what moves is added.</param>
/// <param name="Free">What is shown where nothing is painted: on a figure, in a fight.</param>
public sealed record Look(string Colour, Part[] On, Part[] Free)
{
    public Look(string colour, params Part[] always) : this(colour, always, [.. always.Where(part => part is not Painted)]) { }

    public Part[] For(Effect what) => what.On is null ? Free : On;
}

/// <summary>The one table of looks. Another effect is a row here, never code elsewhere.</summary>
internal static class Looks
{
    private static readonly Color Ember = new("#c02a08"), Soot = new("#2a2320");
    private static readonly Rect2 Wide = new(.06f, .1f, .88f, .8f), Top = new(.05f, -.05f, .9f, .2f);

    private static readonly Bits Embers = new(Shape.Dot, 13, new(1.1f, 2.6f), new(.6f, 1.5f)) { Speed = new(22, 58), Cone = 24, Sway = 5, Drag = .4f, Old = Ember, Light = 1, Halo = .9f, Hot = .9f, Shrink = .4f };
    private static readonly Bits Sparks = new(Shape.Dot, 24, new(.3f, .9f), new(.45f, 1)) { Speed = new(70, 190), Cone = 75, Weight = 330, Stretch = .03f, Light = 1, Halo = .35f, Hot = 1, IsBurst = true };
    private static readonly Bits Plume = new(Shape.Puff, 6, new(1.8f, 3.2f), new(5, 9)) { Shapes = 3, Speed = new(20, 34), Cone = 10, Sway = 5, Grow = 7, Spin = .5f, Strength = .3f, Eaten = .6f, Comes = .25f };
    private static readonly Bits Tongues = new(Shape.Tongue, 26, new(.32f, .62f), new(3.4f, 6.4f)) { Speed = new(18, 46), Cone = 14, Shrink = .55f, IsUpright = true, Old = new("#d0300a"), Light = .85f, Halo = .3f, Hot = 1, Eaten = .7f };

    private static readonly Bits Cold = new(Shape.Puff, 3, new(1, 1.8f), new(5, 9)) { Shapes = 3, Speed = new(8, 18), Way = 90, Cone = 40, Grow = 7, Strength = .22f, Eaten = .6f };

    public static readonly IReadOnlyDictionary<string, Look> Of = new Dictionary<string, Look>
    {
        ["flame"] = new("#ff9a3c", [new Painted(3.2f, 75, 11) { Flicker = .5f }, new Shine(.22f, 1.9f) { Flicker = .5f }], [Tongues, new Shine(.3f, 2.4f) { Flicker = .5f }, Embers with { Many = 4 }]),
        ["glow"] = new("#ffc46b", [new Painted(0, 0, 10) { Flicker = .55f }, new Shine(.12f, 1.7f) { Flicker = .5f }], [new Shine(.45f, 1.6f) { Flicker = .45f }]),
        ["embers"] = new("#ff6a2a", [new Painted(.6f, 12, 9) { Flicker = .6f }, Embers], [Embers, new Shine(.2f, 1.6f) { Flicker = .4f }]),
        ["sparks"] = new("#ffd27a", Sparks),
        ["smoke"] = new("#9b9b9b", Plume),
        ["steam"] = new("#eef2f5", Plume with { Many = 7, Life = new(.9f, 1.8f), Speed = new(30, 52), Strength = .26f }),
        ["lava"] = new("#ff7a2a", new Painted(1.6f, 14, 16) { Flicker = .5f }, Embers with { Many = 5 }, new Shine(.2f, 1.5f) { Flicker = .3f }),
        ["heat"] = new("#ffb070", [new Painted(.9f, 55, 9) { IsAll = true }], []),
        ["rays"] = new("#ffe9b0", new Rays(1), new Bits(Shape.Dot, 2.4f, new(5, 9), new(.25f, .5f)) { Speed = new(1, 4), Cone = 180, Sway = 3, From = Wide, Light = 1, Halo = .2f, Strength = .6f, Comes = .3f }),
        ["glint"] = new("#fff6d0", new Bits(Shape.Star, 1.3f, new(.5f, .9f), new(3, 6)) { From = Wide, Light = 1, Halo = .3f, Hot = 1, Spin = .8f, Comes = .45f }),
        ["drips"] = new("#9fd0e8", new Bits(Shape.Drop, 1.6f, new(.55f, .7f), new(.9f, 1.3f)) { Speed = new(0, 4), Way = 90, Weight = 260, IsUpright = true, From = new(.1f, .05f, .8f, .1f), Strength = .9f, Hot = .9f }),
        ["splash"] = new("#9fd0e8", new Bits(Shape.Drop, 14, new(.35f, .7f), new(.8f, 1.7f)) { Speed = new(50, 150), Cone = 65, Weight = 360, Stretch = .012f, Hot = .8f, IsBurst = true }),
        ["mist"] = new("#dfe8ee", new Bits(Shape.Puff, 2.6f, new(4, 7), new(20, 34)) { Shapes = 3, Speed = new(5, 12), Way = 0, Cone = 12, Grow = 2, From = new(0, .5f, 1, .4f), Strength = .13f, Comes = .35f }),
        ["dust"] = new("#c9b79a", new Bits(Shape.Puff, 10, new(.6f, 1.3f), new(5, 9)) { Shapes = 3, Speed = new(20, 70), Cone = 82, Drag = 3, Grow = 14, Strength = .42f, Eaten = .7f, IsBurst = true }),
        ["leaves"] = new("#7cae4c", new Bits(Shape.Leaf, 1.8f, new(2.6f, 4.2f), new(1.4f, 2.4f)) { Speed = new(14, 26), Way = 80, Cone = 25, Sway = 16, Spin = 3, From = Top }),
        ["stone chips"] = new("#8d8378", new Bits(Shape.Chip, 10, new(.6f, 1), new(1.1f, 2.6f)) { Speed = new(70, 190), Cone = 60, Weight = 520, Spin = 9, IsBurst = true }),
        ["wood chips"] = new("#d9c8a4", new Bits(Shape.Curl, 9, new(.6f, 1), new(1.2f, 2.4f)) { Speed = new(70, 170), Cone = 60, Weight = 420, Spin = 10, IsBurst = true }),
        ["shield"] = new("#cfe6ff", new Burst(0, 1.1f, .8f), new Shine(.35f, 1.1f)),
        ["blood"] = new("#a3121c", new Bits(Shape.Drop, 9, new(.3f, .55f), new(.7f, 1.5f)) { Speed = new(60, 160), Cone = 42, Weight = 420, Stretch = .012f, Hot = .35f, IsBurst = true }),
        ["frost"] = new("#dff6ff", new Bits(Shape.Flake, 5, new(.9f, 1.8f), new(.9f, 1.9f)) { Speed = new(4, 16), Way = 90, Cone = 60, Spin = 2, From = Wide, Light = .5f, Halo = .3f }, Cold),
        ["shards"] = new("#bfefff", new Bits(Shape.Shard, 12, new(.4f, .8f), new(1.8f, 4.4f)) { Speed = new(110, 300), Cone = 62, Weight = 300, Drag = 1.6f, Stretch = .004f, Light = .35f, Halo = .2f, Hot = .8f, IsBurst = true }),
        ["shadow"] = new("#3a1248", new Bits(Shape.Puff, 9, new(.9f, 1.7f), new(5, 9)) { Shapes = 3, Speed = new(8, 26), Cone = 50, Sway = 4, Grow = 9, Spin = .9f, Strength = .55f, Eaten = .8f }),
        ["lightning"] = new("#7d95ff", new Arcs(1), new Shine(.3f, 1.3f) { Flicker = .9f }),
        ["magic"] = new("#ffd76a", new Bits(Shape.Star, 12, new(.6f, 1.3f), new(1.5f, 3.4f)) { Speed = new(8, 30), Cone = 40, Spin = 1.2f, From = Wide, Light = 1, Halo = .5f, Hot = 1, Comes = .3f }, new Shine(.24f, 1.5f)),

        // What a blow does where it lands, by its damage; not in the list, for no picture has it.
        ["hit/physical"] = new("#b3b1ac", new Burst(7, .5f, .26f), Flying(Shape.Dot, 16, 420) with { Old = new("#ffb648") }),
        ["hit/fire"] = new("#f5431a", new Burst(9, .35f, .3f), Flying(Shape.Dot, 26, 240) with { Life = new(.4f, 1.1f), Hot = 1, Halo = .6f, Old = Ember },
            Tongues with { Many = 12, IsBurst = true, Speed = new(40, 150), Cone = 70, Drag = 3, Size = new(6, 12) }, Plume with { Many = 5, IsBurst = true, Life = new(.8f, 1.5f), Strength = .22f, Old = Soot }),
        ["hit/frost"] = new("#3fd0ff", new Burst(9, .35f, .3f), Flying(Shape.Shard, 14, 300) with { Size = new(2.4f, 6), Stretch = .002f, Light = .3f }, Flying(Shape.Flake, 10, 90) with { Weight = 40, Size = new(1.2f, 2.4f), Life = new(.7f, 1.4f), Stretch = 0, Spin = 3 },
            Cold with { Many = 6, IsBurst = true, Speed = new(20, 70), Cone = 90, Drag = 3, Strength = .35f }),
        ["hit/lightning"] = new("#2450f5", new Burst(11, .5f, .24f), new Arcs(1.5f), Flying(Shape.Dot, 24, 380) with { Hot = 1 }),
        ["hit/dark"] = new("#a02ac8", new Burst(8, .2f, .32f), new Bits(Shape.Puff, 14, new(.5f, 1.1f), new(8, 15)) { Shapes = 3, Speed = new(30, 130), Cone = 180, Drag = 3.4f, Grow = 12, Spin = 1.4f, Strength = .6f, Eaten = .8f, IsBurst = true, Old = new("#1d0828") },
            Flying(Shape.Dot, 12, 160) with { Weight = -60, Halo = .7f }),
        ["hit/spirit"] = new("#ffc93a", new Burst(12, .8f, .36f), Flying(Shape.Star, 16, 170) with { Size = new(2, 5), Weight = -30, Stretch = 0, Spin = 2, Life = new(.5f, 1.2f) }, new Shine(.5f, 1.2f)),
    };

    /// <summary>Bits that fly off a blow.</summary>
    private static Bits Flying(Shape shape, float many, float fast) => new(shape, many, new(.22f, .6f), new(.5f, 1.3f)) { Speed = new(fast * .25f, fast), Cone = 58, Drag = 2.4f, Weight = 260, Stretch = .03f, Light = 1, Halo = .4f, Hot = .8f, IsBurst = true };
}
