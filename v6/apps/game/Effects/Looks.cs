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
    private static readonly Rect2 Wide = new(.06f, .1f, .88f, .8f), Top = new(.05f, -.05f, .9f, .2f), Tall = new(-.1f, -2, .6f, 5);

    private static readonly Bits Embers = new(Shape.Dot, 13, new(1.1f, 2.6f), new(.6f, 1.5f)) { Speed = new(22, 58), Cone = 24, Sway = 5, Drag = .4f, Old = Ember, Light = 1, Halo = .9f, Hot = .9f, Shrink = .4f };
    private static readonly Bits Sparks = new(Shape.Dot, 24, new(.3f, .9f), new(.45f, 1)) { Speed = new(70, 190), Cone = 75, Weight = 330, Stretch = .03f, Light = 1, Halo = .35f, Hot = 1, IsBurst = true };
    private static readonly Bits Plume = new(Shape.Puff, 6, new(1.8f, 3.2f), new(5, 9)) { Shapes = 3, Speed = new(20, 34), Cone = 10, Sway = 5, Grow = 7, Spin = .5f, Strength = .3f, Eaten = .6f, Comes = .25f };
    private static readonly Bits Tongues = new(Shape.Tongue, 26, new(.32f, .62f), new(3.4f, 6.4f)) { Speed = new(18, 46), Cone = 14, Shrink = .55f, IsUpright = true, Old = new("#d0300a"), Light = .85f, Halo = .3f, Hot = 1, Eaten = .7f };

    /// <summary>Heavy glowing crumbs of a blow: they arc, and fall.</summary>
    private static readonly Bits Falling = new(Shape.Dot, 12, new(.45f, 1), new(.5f, 1.1f)) { Speed = new(70, 210), Cone = 62, Weight = 560, Stretch = .02f, Light = 1, Halo = .5f, Hot = .9f, IsBurst = true };
    private static readonly Bits Cold = new(Shape.Puff, 3, new(1, 1.8f), new(5, 9)) { Shapes = 3, Speed = new(8, 18), Way = 90, Cone = 40, Grow = 7, Strength = .22f, Eaten = .6f };

    private static readonly Bits Dusty = new(Shape.Puff, 10, new(.6f, 1.3f), new(5, 9)) { Shapes = 3, Speed = new(20, 70), Cone = 82, Drag = 3, Grow = 14, Strength = .42f, Eaten = .7f, IsBurst = true };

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
        ["dust"] = new("#c9b79a", Dusty),
        ["leaves"] = new("#7cae4c", new Bits(Shape.Leaf, 1.8f, new(2.6f, 4.2f), new(1.4f, 2.4f)) { Speed = new(14, 26), Way = 80, Cone = 25, Sway = 16, Spin = 3, From = Top }),
        ["stone chips"] = new("#8d8378", new Bits(Shape.Chip, 10, new(.6f, 1), new(1.1f, 2.6f)) { Speed = new(70, 190), Cone = 60, Weight = 520, Spin = 9, IsBurst = true }),
        ["wood chips"] = new("#d9c8a4", new Bits(Shape.Curl, 9, new(.6f, 1), new(1.2f, 2.4f)) { Speed = new(70, 170), Cone = 60, Weight = 420, Spin = 10, IsBurst = true }),
        ["shield"] = new("#cfe6ff", new Bits(Shape.Dot, 30, new(.4f, 1.1f), new(.5f, 1.3f)) { From = Wide, Speed = new(10, 46), Cone = 30, Sway = 3, Light = 1, Halo = .7f, Hot = 1, IsBurst = true },
            new Bits(Shape.Star, 6, new(.4f, .8f), new(2, 4)) { From = Wide, Speed = new(4, 14), Spin = 1, Light = 1, Halo = .4f, Hot = 1, IsBurst = true }, new Shine(.5f, 1.2f)),
        ["blood"] = new("#a3121c", new Bits(Shape.Drop, 9, new(.3f, .55f), new(.7f, 1.5f)) { Speed = new(60, 160), Cone = 42, Weight = 420, Stretch = .012f, Hot = .35f, IsBurst = true }),
        ["frost"] = new("#dff6ff", new Bits(Shape.Flake, 5, new(.9f, 1.8f), new(.9f, 1.9f)) { Speed = new(4, 16), Way = 90, Cone = 60, Spin = 2, From = Wide, Light = .5f, Halo = .3f }, Cold),
        ["shards"] = new("#bfefff", new Bits(Shape.Shard, 12, new(.4f, .8f), new(1.8f, 4.4f)) { Speed = new(110, 300), Cone = 62, Weight = 300, Drag = 1.6f, Stretch = .004f, Light = .35f, Halo = .2f, Hot = .8f, IsBurst = true }),
        ["shadow"] = new("#3a1248", new Bits(Shape.Puff, 9, new(.9f, 1.7f), new(5, 9)) { Shapes = 3, Speed = new(8, 26), Cone = 50, Sway = 4, Grow = 9, Spin = .9f, Strength = .55f, Eaten = .8f }),
        ["lightning"] = new("#7d95ff", new Arcs(1), new Shine(.3f, 1.3f) { Flicker = .9f }),
        ["magic"] = new("#ffd76a", new Bits(Shape.Star, 12, new(.6f, 1.3f), new(1.5f, 3.4f)) { Speed = new(8, 30), Cone = 40, Spin = 1.2f, From = Wide, Light = 1, Halo = .5f, Hot = 1, Comes = .3f }, new Shine(.24f, 1.5f)),

        ["ash"] = new("#8f8a86", new Bits(Shape.Chip, 5, new(2.4f, 4), new(.5f, 1.1f)) { Speed = new(8, 20), Way = 90, Cone = 30, Sway = 8, Spin = 2, From = Wide, Strength = .7f }),
        ["spray"] = new("#e6f2f8", new Bits(Shape.Drop, 16, new(.4f, .9f), new(.5f, 1.2f)) { Speed = new(40, 110), Cone = 35, Weight = 260, From = new(.1f, .7f, .8f, .2f), Hot = .8f, Strength = .8f }, Cold with { Way = -90 }),
        ["ripples"] = new("#cfeaf6", [new Painted(1.1f, 9, 12) { IsAll = true }], []),
        ["flow"] = new("#d6eef8", [new Painted(.8f, -46, 9) { IsAll = true }, new Bits(Shape.Drop, 4, new(.5f, .9f), new(.5f, 1)) { Speed = new(50, 90), Way = 90, Cone = 8, From = Wide, IsUpright = true, Strength = .55f }], []),
        ["bubbles"] = new("#dff0e6", new Bits(Shape.Bubble, 4, new(.8f, 1.9f), new(.9f, 2.6f)) { Speed = new(10, 26), Cone = 14, Sway = 4, From = Wide, Strength = .9f, Comes = .2f }),
        ["snow"] = new("#f6fbff", new Bits(Shape.Flake, 6, new(1.6f, 3), new(.8f, 1.7f)) { Speed = new(8, 26), Way = 80, Cone = 70, Sway = 10, Spin = 2, From = Wide }),
        ["breath"] = new("#eef4f8", new Bits(Shape.Puff, 1.4f, new(.9f, 1.4f), new(3, 5)) { Shapes = 3, Speed = new(12, 20), Way = -20, Cone = 12, Grow = 6, Strength = .3f, Eaten = .6f }),
        ["petals"] = new("#f2a8c0", new Bits(Shape.Petal, 2, new(2.6f, 4.2f), new(1.2f, 2.1f)) { Speed = new(12, 24), Way = 80, Cone = 30, Sway = 16, Spin = 3, From = Top }),
        ["straw"] = new("#e2c56a", Scattered(Shape.Shard, 12) with { Size = new(1.6f, 3.4f), Weight = 240, Sway = 5, Spin = 6 }),
        ["seeds"] = new("#c79a55", Scattered(Shape.Dot, 16) with { Size = new(.7f, 1.2f), Weight = 560 }),
        ["feathers"] = new("#f4efe6", Scattered(Shape.Feather, 8) with { Size = new(2, 3.8f), Life = new(1.4f, 2.6f), Weight = 34, Drag = 2.6f, Sway = 15, Spin = 2 }),
        ["hair"] = new("#6b4a30", Scattered(Shape.Curl, 8) with { Size = new(1.2f, 2.4f), Life = new(1, 1.9f), Weight = 70, Drag = 2.4f, Sway = 8, Spin = 2 }),
        ["spores"] = new("#d6e07a", new Bits(Shape.Dot, 7, new(2, 4), new(.35f, .8f)) { Speed = new(5, 16), Cone = 50, Sway = 7, From = Wide, Light = .6f, Halo = .5f, Comes = .3f }),
        ["fireflies"] = new("#e6ff7a", new Bits(Shape.Dot, 2.4f, new(2, 4), new(.6f, 1)) { Speed = new(4, 14), Cone = 180, Sway = 12, From = Wide, Light = 1, Halo = 1, Hot = 1, Comes = .4f }),
        ["flies"] = new("#1d1a16", new Bits(Shape.Dot, 6, new(.8f, 1.7f), new(.45f, .8f)) { Speed = new(30, 80), Cone = 180, Sway = 9, Pull = 1, From = Wide }),
        ["butterflies"] = new("#f0b84a", new Bits(Shape.Petal, .8f, new(2.6f, 4.6f), new(1.6f, 2.6f)) { Speed = new(10, 24), Cone = 90, Sway = 18, Spin = 5, From = Wide, Comes = .2f }),
        ["sand"] = new("#dcbf86", Scattered(Shape.Dot, 26) with { Size = new(.35f, .8f), Weight = 480, Speed = new(40, 120) }, Dusty with { Many = 4, Strength = .26f }),
        ["earth"] = new("#5c4230", Scattered(Shape.Chip, 13) with { Size = new(1.2f, 3.2f), Spin = 7 }, Dusty with { Many = 4, Strength = .28f }),
        ["flour"] = new("#fbf7ee", Dusty with { Many = 14, Strength = .55f }),
        ["grit"] = new("#9a8f80", new Bits(Shape.Chip, 3, new(.5f, .9f), new(.5f, 1.2f)) { Speed = new(0, 10), Way = 90, Cone = 20, Weight = 420, Spin = 5, From = Top }),
        ["scraps"] = new("#a79c8c", Scattered(Shape.Chip, 9) with { Size = new(1, 2.4f), Spin = 10 }),
        ["threads"] = new("#d9cdb8", Scattered(Shape.Curl, 9) with { Size = new(1, 2), Life = new(.9f, 1.8f), Weight = 80, Drag = 2.6f, Sway = 7, Spin = 3 }),
        ["paper"] = new("#f6eed9", Scattered(Shape.Petal, 8) with { Size = new(2, 3.6f), Life = new(1.2f, 2.3f), Weight = 50, Drag = 2.4f, Sway = 13, Spin = 4 }),
        ["coins"] = new("#f5c542", Scattered(Shape.Coin, 11) with { Size = new(1.3f, 2), Weight = 560, Lands = true, Life = new(.8f, 1.3f), Hot = .8f }, new Bits(Shape.Star, 5, new(.3f, .6f), new(2, 4)) { From = Wide, Light = 1, Halo = .3f, Hot = 1, IsBurst = true }),
        ["crumbs"] = new("#c8935a", Scattered(Shape.Chip, 11) with { Size = new(.5f, 1.2f), Speed = new(30, 100) }),
        ["stars"] = new("#fff3c4", new Bits(Shape.Star, 3, new(.9f, 2), new(1.4f, 3)) { From = Wide, Light = 1, Halo = .35f, Hot = 1, Comes = .45f }),
        ["wisps"] = new("#bfe9ff", new Bits(Shape.Puff, 2.6f, new(1.8f, 3.4f), new(3, 6)) { Shapes = 3, Speed = new(8, 24), Cone = 70, Sway = 14, Light = .9f, Halo = .8f, Strength = .5f, From = Wide, Comes = .35f }, new Shine(.18f, 1.5f)),
        ["curse"] = new("#8a2fb0", new Bits(Shape.Rune, 4, new(1.1f, 2), new(1.8f, 3.2f)) { Speed = new(6, 18), Cone = 60, Spin = 1, From = Wide, Light = .7f, Halo = .6f, Comes = .3f }, Plume with { Many = 2.4f, Strength = .3f, Old = new("#1d0828") }),
        ["sleep"] = new("#f4f7ff", new Bits(Shape.Zed, 1, new(1.7f, 2.3f), new(1.8f, 2.6f)) { Speed = new(14, 20), Way = -62, Cone = 8, Sway = 5, Grow = 1.5f, IsUpright = true, Comes = .2f }),
        ["music"] = new("#ffe7a8", new Bits(Shape.Note, 1.5f, new(1.4f, 2.3f), new(2.4f, 3.4f)) { Speed = new(16, 28), Cone = 30, Sway = 7, IsUpright = true, Comes = .2f }),
        ["hearts"] = new("#e8506a", new Bits(Shape.Heart, 1.5f, new(1.3f, 2.2f), new(1.8f, 2.8f)) { Speed = new(14, 26), Cone = 24, Sway = 6, IsUpright = true, Comes = .2f, Hot = .8f }),
        ["dizzy"] = new("#ffe27a", new Bits(Shape.Star, 4, new(.8f, 1.3f), new(2, 3.2f)) { Speed = new(14, 30), Way = 0, Cone = 180, Sway = 9, Pull = .6f, Light = .9f, Halo = .4f, Hot = 1 }),
        ["tears"] = new("#bfe3f5", new Bits(Shape.Drop, 1.8f, new(.6f, .9f), new(.7f, 1.1f)) { Speed = new(4, 10), Way = 90, Cone = 8, Weight = 130, IsUpright = true, Hot = .9f }),
        ["sweat"] = new("#cfeaf6", new Bits(Shape.Drop, 1.6f, new(.45f, .7f), new(.8f, 1.2f)) { Speed = new(30, 60), Cone = 60, Weight = 260, Stretch = .012f, Hot = .9f }),
        ["poison"] = new("#9fd03a", new Bits(Shape.Puff, 5, new(1.4f, 2.6f), new(4, 7)) { Shapes = 3, Speed = new(10, 24), Cone = 20, Sway = 7, Grow = 6, Spin = .7f, Strength = .34f, Eaten = .7f, Comes = .25f }, new Bits(Shape.Bubble, 1.6f, new(.8f, 1.5f), new(.7f, 1.6f)) { Speed = new(10, 22), Cone = 20, Sway = 3, From = Wide }),

        // What flies, seen from itself: it goes to the right, and what comes off it stays behind. Not in the list either.
        ["fly/thing"] = new("#ffffff", Behind(Shape.Dot, 46, 420) with { Size = new(.3f, .8f), Strength = .5f }),
        ["fly/ghost"] = new("#cfe6ff", Behind(Shape.Puff, 26, 260) with { Shapes = 3, Size = new(5, 11), Strength = .45f, Eaten = .6f, Stretch = 0 }, Behind(Shape.Dot, 50, 380), new Shine(.4f, 5)),
        ["fly/ball"] = new("#ffc46b", Core(7), Behind(Shape.Dot, 130, 420), Behind(Shape.Tongue, 60, 240) with { Size = new(3, 7), Shrink = .6f, Stretch = .012f, Life = new(.12f, .3f) }, new Shine(.55f, 6)),
        ["fly/beam"] = new("#fff0c0", Core(5), Behind(Shape.Dot, 190, 1500) with { Cone = 1, Life = new(.06f, .16f), Size = new(.8f, 2.2f), Stretch = .02f, Halo = .8f, Hot = 1 }, Behind(Shape.Dot, 50, 380) with { Cone = 26 }, new Shine(.5f, 7)),
        ["fly/stream"] = new("#ffc46b", Core(5), Behind(Shape.Tongue, 110, 620) with { Cone = 7, Size = new(3, 7), Life = new(.12f, .34f), Shrink = .4f, Stretch = .008f, Sway = 5 }, Behind(Shape.Dot, 120, 560) with { Cone = 12, Sway = 4 }, new Shine(.4f, 5)),
        ["fly/lightning"] = new("#7d95ff", Core(6), new Arcs(1.6f), Behind(Shape.Dot, 190, 1300) with { Cone = 2, Life = new(.05f, .16f), Size = new(.6f, 1.6f), Stretch = .02f, Hot = 1, Sway = 7 }, Behind(Shape.Dot, 60, 400) with { Cone = 50 }, new Shine(.6f, 7) { Flicker = .9f }),
        ["fly/wave"] = new("#dff2ff", Behind(Shape.Puff, 60, 220) with { Shapes = 3, From = Tall, Size = new(6, 12), Life = new(.12f, .34f), Strength = .5f, Eaten = .5f, Stretch = 0 }, Behind(Shape.Dot, 150, 460) with { From = Tall, Cone = 6 }),
        ["fly/ring"] = new("#ffe9a0", new Bits(Shape.Dot, 190, new(.16f, .2f), new(.7f, 1.5f)) { Speed = new(150, 170), Cone = 180, Stretch = .02f, Light = 1, Halo = .7f, Hot = 1 }, Behind(Shape.Dot, 60, 380), new Shine(.45f, 5)),
        ["fly/cloud"] = new("#9fb58a", Behind(Shape.Puff, 40, 170) with { Shapes = 3, Size = new(8, 17), Life = new(.3f, .7f), Grow = 12, Strength = .5f, Eaten = .7f, Light = 0, Stretch = 0, Cone = 40, Spin = 1.2f }, Behind(Shape.Dot, 30, 240) with { Cone = 40 }),
        ["fly/splash"] = new("#9fd0e8", Behind(Shape.Drop, 110, 320) with { Size = new(1, 2.8f), Cone = 24, Weight = 160, Light = 0, Halo = 0, Hot = .9f, Stretch = .012f }, Behind(Shape.Drop, 30, 90) with { Size = new(2.4f, 4.4f), Light = 0, Halo = 0, Hot = .9f, Cone = 180 }),
        ["fly/shards"] = new("#dff6ff", Behind(Shape.Shard, 44, 120) with { From = new(-.6f, -.4f, 2.2f, 1.8f), Size = new(2.4f, 6), Life = new(.2f, .4f), Light = .3f, Hot = .8f, Stretch = .01f, Cone = 6 }, Behind(Shape.Dot, 70, 420)),
        // Or it is simply there, on whom it strikes.
        ["there/pillar"] = new("#fff0c0", Flash(14), Flying(Shape.Dot, 90, 620) with { Cone = 5, Drag = 1.2f, Weight = 0, Life = new(.3f, .8f), Hot = 1, From = new(.2f, .8f, .6f, .6f) }, Flying(Shape.Puff, 14, 360) with { Shapes = 3, Cone = 6, Drag = 2, Weight = 0, Size = new(6, 12), Strength = .5f, Stretch = 0, From = new(.3f, .8f, .4f, .5f) }, new Shine(.5f, 1.6f)),
        ["there/spikes"] = new("#dff6ff", Flash(8), Flying(Shape.Shard, 26, 330) with { Cone = 22, Size = new(3, 9), Stretch = .006f, Weight = 420, Light = .25f, Life = new(.35f, .8f), From = new(.1f, .9f, .8f, .3f) }, Dusty),
        ["there/mark"] = new("#d9a0ff", Flash(8), new Bits(Shape.Rune, 9, new(.5f, 1.1f), new(3, 5.5f)) { Speed = new(6, 26), Cone = 180, Spin = 1, From = Wide, Light = .8f, Halo = .7f, IsBurst = true }, Flying(Shape.Dot, 26, 170) with { Cone = 180, Weight = -40 }),

        // What a blow does where it lands, by its damage; not in the list, for no picture has it. Particles and a short light, never a drawn star (D-1103 point 4345).
        // How much, how large and how far is for a blow of the force 1 (point 4478: Battle/Impact). Its own colour covers what lies behind; only the glare is white.
        ["hit/physical"] = new("#e6dccb", [.. Glare(9), Thrown(Shape.Dot, 30, 560) with { Light = 1, Hot = 1, Old = new("#ff9a34") }, Falling with { Many = 14, Size = new(.7f, 1.6f), Old = new("#ff7a1c") },
            new Bits(Shape.Puff, 7, new(.35f, .8f), new(4, 8)) { Shapes = 3, Speed = new(30, 130), Cone = 80, Drag = 4, Grow = 14, Strength = .34f, Eaten = .7f, IsBurst = true, Old = new("#8d8378") }]),
        ["hit/fire"] = new("#f5431a", [.. Glare(11), Tongues with { Many = 24, IsBurst = true, Speed = new(60, 240), Cone = 75, Drag = 3.4f, Size = new(5, 12), Life = new(.3f, .75f), Light = .45f, Hot = .8f },
            Thrown(Shape.Dot, 36, 380) with { Life = new(.4f, 1.2f), Old = Ember }, Embers with { Many = 16, IsBurst = true, Cone = 70, Speed = new(40, 150), Drag = 1.6f },
            Plume with { Many = 7, IsBurst = true, Speed = new(20, 80), Cone = 60, Drag = 1.5f, Life = new(.8f, 1.7f), Strength = .3f, Old = Soot }]),
        ["hit/frost"] = new("#3fd0ff", [.. Glare(9), Thrown(Shape.Shard, 24, 430) with { Size = new(2.2f, 6.4f), Life = new(.3f, .8f), Stretch = .002f, Weight = 380, Light = .15f }, Thrown(Shape.Dot, 20, 320),
            Thrown(Shape.Flake, 14, 140) with { Weight = 40, Size = new(1.2f, 2.8f), Life = new(.7f, 1.6f), Stretch = 0, Spin = 3 }, Cold with { Many = 10, IsBurst = true, Speed = new(30, 120), Cone = 100, Drag = 3, Strength = .45f }]),
        ["hit/lightning"] = new("#3f6bff", [.. Glare(14), new Arcs(3), Thrown(Shape.Dot, 50, 640) with { Life = new(.18f, .55f), Halo = .9f }, Falling with { Many = 14, Size = new(.7f, 1.6f), Light = .5f, Hot = .6f }, new Shine(.5f, 1.3f)]),
        ["hit/dark"] = new("#c23cf2", [.. Glare(13), new Bits(Shape.Puff, 20, new(.5f, 1.3f), new(6, 14)) { Shapes = 3, Speed = new(40, 200), Cone = 180, Drag = 3.4f, Grow = 12, Spin = 1.4f, Strength = .8f, Eaten = .8f, IsBurst = true, Old = new("#1d0828") },
            Thrown(Shape.Dot, 44, 340) with { Weight = -60, Halo = 1, Hot = .7f, Life = new(.4f, 1.2f) }]),
        ["hit/spirit"] = new("#ffc93a", [.. Glare(11), Thrown(Shape.Star, 18, 250) with { Size = new(2, 5.4f), Weight = -30, Stretch = 0, Spin = 2, Life = new(.5f, 1.3f) },
            Thrown(Shape.Dot, 34, 300) with { Weight = -70, Halo = .9f, Life = new(.5f, 1.4f) }, new Shine(.6f, 1.3f)]),
        // Over that for a critical hit, in the colour of its damage: a ring that widens to all sides, and streaks that fly far beyond it.
        ["hit/critical"] = new("#ffffff", [.. Glare(13), Thrown(Shape.Dot, 46, 0) with { Speed = new(300, 330), Cone = 180, Drag = 4.6f, Weight = 0, Life = new(.35f, .6f), Halo = .9f },
            Thrown(Shape.Dot, 18, 900) with { Speed = new(520, 900), Cone = 180, Weight = 60, Life = new(.25f, .55f), Stretch = .05f }]),
        // The blow that fells a boss: a white heart, a ring of light that widens, golden splinters (picture midquest-4).
        ["hit/kill"] = new("#ffb52e", Flash(34) with { Many = 6, Life = new(.3f, .8f) }, Flying(Shape.Dot, 90, 0) with { Speed = new(330, 360), Cone = 180, Drag = 4.2f, Weight = 0, Size = new(1, 2), Life = new(.8f, 1.5f), Hot = 1, Halo = .8f },
            Flying(Shape.Dot, 80, 760) with { Cone = 180, Drag = 3.4f, Life = new(.5f, 1.6f), Size = new(.8f, 2), Hot = 1, Old = new("#ff7a14") },
            Flying(Shape.Shard, 34, 420) with { Cone = 180, Drag = 2.2f, Life = new(.9f, 1.8f), Size = new(2.4f, 7), Stretch = 0, Spin = 7, Light = .3f }, Embers with { Many = 30, IsBurst = true, Cone = 180, Speed = new(40, 190), Drag = 1.8f }),
    };

    /// <summary>Bits that fly off a blow.</summary>
    private static Bits Flying(Shape shape, float many, float fast) => new(shape, many, new(.22f, .6f), new(.5f, 1.3f)) { Speed = new(fast * .25f, fast), Cone = 58, Drag = 2.4f, Weight = 260, Stretch = .03f, Light = 1, Halo = .4f, Hot = .8f, IsBurst = true };

    /// <summary>The same in a strong colour of their own, whatever is behind them.</summary>
    private static Bits Thrown(Shape shape, float many, float fast) => Flying(shape, many, fast) with { Size = new(.8f, 2.1f), Light = .35f, Halo = .6f, Hot = .45f };

    /// <summary>The point that is struck: white for two or three pictures, with a light in the colour of the blow round it.</summary>
    private static Bits[] Glare(float wide) =>
    [
        Flash(wide) with { Many = 5, Strength = .9f },
        new(Shape.Dot, 2, new(.1f, .17f), new(wide * .55f, wide * .7f)) { Speed = new(0, 6), Cone = 180, Grow = wide * 4, Light = .8f, Halo = 1, Hot = 1, Comes = .02f, IsBurst = true },
    ];

    /// <summary>Light things that are thrown up where something is struck, and fall.</summary>
    private static Bits Scattered(Shape shape, float many) => new(shape, many, new(.5f, 1), new(1, 2)) { Speed = new(60, 170), Cone = 62, Weight = 420, IsBurst = true };

    /// <summary>What streams behind something that flies to the right.</summary>
    private static Bits Behind(Shape shape, float many, float fast) => new(shape, many, new(.1f, .36f), new(.5f, 1.4f)) { Speed = new(fast * .4f, fast), Way = 180, Cone = 10, Stretch = .02f, Light = 1, Halo = .5f, Hot = .8f, Comes = .05f };

    /// <summary>The bright boiling heart of a magic missile.</summary>
    private static Bits Core(float wide) => new(Shape.Puff, 70, new(.08f, .18f), new(wide * .6f, wide)) { Shapes = 3, Speed = new(10, 60), Cone = 180, Strength = .75f, Light = 1, Halo = .7f, Hot = 1, Eaten = .4f, Comes = .1f };

    /// <summary>The short soft light of a blow.</summary>
    private static Bits Flash(float wide) => new(Shape.Puff, 4, new(.12f, .26f), new(wide * .7f, wide)) { Shapes = 3, Speed = new(0, 16), Cone = 180, Grow = wide * 5, Strength = .6f, Light = 1, Halo = .5f, Hot = 1, Eaten = .5f, Comes = .02f, IsBurst = true };
}
