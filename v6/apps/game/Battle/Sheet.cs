using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Battle;

/// <summary>What the marks beside somebody's sheet say about how they fight (docs/design/particles.md section 8).</summary>
internal sealed record Sheet(Sheet.Blow? Attack, Dictionary<string, float[]>? Shift, Dictionary<string, Sheet.Drawn> Poses)
{
    /// <param name="Way">"swing", "shoot" ...: how it is done.</param>
    /// <param name="Sheds">What comes off it all the while: "embers".</param>
    internal sealed record Blow(string Way, Flies? Flies, string? Sheds)
    {
        private static readonly HashSet<string> Made = ["arrow", "bolt", "bullet", "spear", "knife", "axe", "star", "stone", "thing"], OnlyFromAWeapon = ["arrow", "bolt", "bullet", "thing"];
        private static readonly HashSet<string> FromAfar = ["shoot", "throw", "cast", "breathe", "sound", "creature"];

        /// <summary>It is what flies that strikes, not the weapon or the hand.</summary>
        public bool IsFromAfar => FromAfar.Contains(Way);

        /// <summary>
        /// The sheet says what it looks like: "arrow" is an arrow where somebody shoots one, but thrown or cast with magic it is magic in that shape: ice
        /// flies as shards, and the rest as a ball of its element where nobody throws such a thing by hand (D-1103 point 4455).
        /// </summary>
        public Blow With(Element element)
        {
            if (Flies is not { } flies || Way == "shoot" || element.Name == "physical" || !Made.Contains(flies.What)) return this;
            return element.Name == "frost" ? this with { Flies = flies with { What = "shards" } } : OnlyFromAWeapon.Contains(flies.What) ? this with { Flies = flies with { What = "ball" } } : this;
        }
    }
    /// <param name="Together">Several leave at the same moment, side by side; otherwise one after the other.</param>
    internal sealed record Flies(string What, int? Count, string? Path, string? Colour, bool Together = false);
    internal sealed record Drawn(float[] Size, float Low, Dictionary<string, float[]> Points, Thing[]? Items, Leaving[]? Leaves, Contact? Contact);
    /// <summary>Where a shot leaves, and which one.</summary>
    internal sealed record Leaving(float[] At, string What);
    /// <summary>Where a blow of work lands, and what flies off.</summary>
    internal sealed record Contact(float[] At, string Flies);
    /// <summary>Something in the hands. Which end strikes is called by what it is: the tip of a blade, the head of a hammer.</summary>
    internal sealed record Thing(string Slot, string Shape, float[]? Grip, float[]? Base, float[]? Tip, float[]? End, float[]? Head, float[]? Emit, float[]? Swing, bool? Doubtful)
    {
        public float[]? Strikes => End ?? Tip ?? Head ?? Emit;
    }

    /// <summary>Of the one thing that strikes: where it begins and ends. None: nothing is held, or the marks aren't sure.</summary>
    /// <param name="Mark">Where its tip is halfway.</param>
    internal sealed record Strikes(Held Held, Vector2? Mark, string Slot, float Edge);

    public static Sheet Of(Tables tables, string sheet) => tables.Read<Sheet>($"marks/{sheet}");

    public Vector2 In(string pose, float[] share) => new Vector2(share[0], share[1]) * new Vector2(Poses[pose].Size[0], Poses[pose].Size[1]);

    public Vector2? Point(string pose, string name) => Poses[pose].Points.TryGetValue(name, out float[]? at) ? In(pose, at) : null;

    /// <summary>Where the second picture of a pair lies, seen from the first.</summary>
    public Vector2 ShiftOf(string pose) => Shift?.GetValueOrDefault(pose) is [var x, var y] ? new(x, y) : Vector2.Zero;

    public Strikes? Weapon(string pose, string? slot = null) => (
        from thing in Poses[pose].Items ?? []
        where thing is { Grip: not null, Strikes: not null, Doubtful: not true } && thing.Shape != "shield" && (slot is null || thing.Slot == slot)
        orderby thing.Slot == "main" ? 0 : 1
        let held = new Held(In(pose, thing.Grip!), In(pose, thing.Strikes!))
        select new Strikes(held, thing.Swing is { } mark ? In(pose, mark) : null, thing.Slot, thing.Base is { } edge ? In(pose, edge).DistanceTo(held.Grip) / Math.Max(held.Long, 1) : .35f)).FirstOrDefault();

    /// <summary>The sweep between wind-up and blow, in the points of the wind-up. None: nobody can say how it goes.</summary>
    public Swing? Sweep()
    {
        if (Weapon("attack") is not { } blow) return null;
        Vector2 shift = ShiftOf("windup");
        if ((Weapon("windup", blow.Slot) ?? Weapon("windup")) is not { } before) return null;
        return Swing.Of(before.Held, new(blow.Held.Grip + shift, blow.Held.Tip + shift), blow.Mark + shift);
    }
}
