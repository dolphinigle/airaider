using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;

namespace Misfits.Game.Battle;

/// <summary>
/// What is shot or thrown as a thing: an arrow, a knife, a bottle. Each is a small drawn picture that lies level and points to the right (assets
/// quest-ui/flying, E-0792). They are held from the beginning of the fight, so that none comes late. Magic has no picture: it is light and particles.
/// </summary>
internal sealed partial class Missiles : Node
{
    private static readonly string[] Creatures = ["bird", "wolf"];
    private readonly Dictionary<string, Shown> _all = [];

    /// <summary>A drawn thing: how long it is in centimetres, whether it turns over as it flies, and whether it is pale and takes the colour of its magic.</summary>
    internal sealed record Thing(float Long, bool Tumbles = true, bool IsPale = false)
    {
        /// <summary>Its picture as it lands, so many times as large as it flew. 0: it has none, its bits say it all.</summary>
        public float Hits { get; init; } = 1;
        /// <summary>It lands all over them and bursts; otherwise it goes in with its point.</summary>
        public bool IsOver { get; init; }
        /// <summary>It flies on through whom it strikes and out of the picture (D-1103 point 4469).</summary>
        public bool GoesThrough { get; init; }
    }

    /// <param name="Hit">None: it has no picture of its own as it lands.</param>
    internal sealed record Shown(Picture Flying, Picture? Hit, Thing Thing);

    private static readonly Dictionary<string, Thing> Things = new()
    {
        ["arrow"] = new(74, Tumbles: false),
        ["bolt"] = new(46, Tumbles: false),
        ["bullet"] = new(13, Tumbles: false) { Hits = 0, GoesThrough = true },
        ["spear"] = new(168, Tumbles: false),
        ["knife"] = new(36),
        ["star"] = new(22),
        ["axe"] = new(62),
        ["hammer"] = new(58),
        ["disc"] = new(40),
        ["plate"] = new(36) { Hits = 1.5f, IsOver = true },
        ["stone"] = new(26) { Hits = 1.5f, IsOver = true },
        ["card"] = new(20),
        ["bottle"] = new(32) { Hits = 0 },
        ["bomb"] = new(32) { Hits = 0 },
        ["net"] = new(84) { Hits = 1.7f, IsOver = true },
        ["egg"] = new(16) { Hits = 2, IsOver = true },
        ["pan"] = new(52),
        ["apple"] = new(18) { Hits = 1.8f, IsOver = true },
        ["boot"] = new(36) { Hits = 1.5f, IsOver = true },
        ["lantern"] = new(40) { Hits = 1.3f, IsOver = true },
        ["coins"] = new(40) { Hits = 1.3f, IsOver = true },
        ["hand"] = new(72, Tumbles: false, IsPale: true),
        ["bird"] = new(78, Tumbles: false, IsPale: true),
        ["wolf"] = new(128, Tumbles: false, IsPale: true),
    };

    /// <param name="all">Everything that may fly in this fight.</param>
    public Missiles(KitTools kit, IEnumerable<Sheet.Flies> all, float sharpness)
    {
        foreach (string name in all.SelectMany(what => what.What == "creature" ? Creatures : NameOf(what) is { } one ? [one] : []).Distinct())
            _all[name] = new(Show(name), Things[name].Hits > 0 ? Show($"{name}-hit") : null, Things[name]);

        Picture Show(string name) => kit.Pictures.Show($"quest-ui/flying/{name}", sharpness * .6f);
    }

    public override void _ExitTree()
    {
        foreach (Shown one in _all.Values)
        {
            one.Flying.Dispose();
            one.Hit?.Dispose();
        }
    }

    /// <summary>None: it is magic.</summary>
    public Shown? Of(Sheet.Flies what) => NameOf(what) is { } name ? _all.GetValueOrDefault(name) : null;

    private static string? NameOf(Sheet.Flies what) => what.What switch
    {
        "creature" => Creatures[Random.Shared.Next(Creatures.Length)],
        // The sheet only says that it is a thing, and its colour.
        "thing" => what.Colour is null ? "stone" : new Color(what.Colour) is var colour && colour.S < .25f ? colour.V > .7f ? "egg" : "pan" : colour.H is < .04f or > .93f && colour.S > .6f ? "apple" : "boot",
        var word => Things.ContainsKey(word) ? word : null,
    };
}
