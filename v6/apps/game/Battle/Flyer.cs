using Godot;
using Misfits.Game.Effects;

namespace Misfits.Game.Battle;

/// <summary>
/// What flies at the enemy (docs/design/particles.md "What flies at the enemy"): a drawn thing, or magic, which is light and particles in the colour of its
/// element and never a drawn shape (D-1103 point 4345). What comes off it streams behind it.
/// </summary>
internal sealed partial class Flyer : Node2D
{
    private const float Spins = 14, ComesIn = .25f;
    private readonly EffectPlayer _effects = new();
    private readonly Sheet.Flies _what;
    private readonly float _centimetre;
    private readonly Sprite2D _thing = new() { TextureFilter = TextureFilterEnum.LinearWithMipmaps };

    /// <param name="sheds">What comes off it, or null.</param>
    public Flyer(Sheet.Flies what, Element element, string? sheds, float centimetre, Missiles missiles)
    {
        (_what, _centimetre, Drawn) = (what, centimetre, missiles.Of(what));
        Color own = what.Colour is { } colour ? new(colour) : element.Full;
        AddChild(_effects);
        AddChild(_thing);
        if (Drawn is { Thing.IsPale: true }) Colour = own.Lerp(Colors.White, .25f);
        Play(Drawn is null ? MagicOf(what.What) : Drawn.Thing.IsPale ? "fly/ghost" : "fly/thing", Drawn is null ? own : element.Pale);
        foreach (string kind in new[] { element.Glows, sheds }.OfType<string>().Distinct()) Play(kind, null);

        void Play(string kind, Color? dyed)
        {
            float wide = (Drawn is null ? 20 : 12) * centimetre;
            _effects.Play(new(kind, new(-wide / 2, -wide / 2, wide, wide), centimetre) { Colour = dyed, IsLongThere = true, IsBlow = true });
        }
    }

    /// <summary>Nothing crosses the way: it is simply there, on whom it strikes.</summary>
    public static bool IsThere(Sheet.Flies what) => what.Path is "there" or "above" or "below" || what.What is "mark" or "pillar" or "spikes";

    /// <summary>What is seen of it there.</summary>
    public static string ThereOf(Sheet.Flies what) => what.What is "mark" or "spikes" ? $"there/{what.What}" : "there/pillar";

    /// <summary>How long it takes for the whole stage, in seconds.</summary>
    public static float Slow(Sheet.Flies what) => what.What switch { "bolt" or "bullet" or "lightning" or "beam" => .16f, "arrow" or "spear" or "shards" => .26f, _ => .46f };

    /// <summary>None: it is magic.</summary>
    public Missiles.Shown? Drawn { get; }
    /// <summary>White: as it is drawn.</summary>
    public Color Colour { get; } = Colors.White;

    public double Speed { set => _effects.Speed = value; }

    /// <param name="share">0: where it leaves, 1: where it strikes, and on from there if it goes through.</param>
    public void Fly(Vector2 from, Vector2 to, float share)
    {
        float high = _what.Path == "arc" ? 130 * _centimetre : 0;
        Vector2 At(float at) => from.Lerp(to, at) + new Vector2(0, -4 * high * at * (1 - at));
        (Position, Rotation) = (At(share), (At(share + .02f) - At(share - .02f)).Angle());
        // Whoever shoots to the left shoots no arrow upside down.
        Scale = new(1, to.X < from.X ? -1 : 1);
        if (Drawn is not { Flying.Texture: { } open, Thing: var thing }) return;
        // A spirit takes shape on its way.
        _thing.Modulate = Colour with { A = thing.IsPale ? Math.Clamp(share / ComesIn, 0, 1) : 1 };
        (_thing.Texture, _thing.Scale, _thing.Rotation) = (open, Vector2.One * thing.Long * _centimetre / open.GetWidth(), thing.Tumbles ? share * Spins : 0);
    }

    private static string MagicOf(string what) => what switch
    {
        "beam" or "stream" or "lightning" or "wave" or "ring" or "cloud" or "splash" or "shards" => $"fly/{what}",
        "whip" => "fly/stream",
        _ => "fly/ball",
    };
}
