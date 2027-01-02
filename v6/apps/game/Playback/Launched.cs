using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>
/// A prize is launched (D-1103 points 176, 177, 4335): it shoots out of where it was, grows past its size and springs back, hangs sparkling long enough to be
/// read, and snaps into its place in the strip, where it lands with a jolt.
/// </summary>
internal sealed partial class Launched : Control
{
    private const double Shoots = .2, Springs = .22, Hangs = .33, Snaps = .42, Rings = .45;
    private const float Bows = 120, TooLarge = 1.28f, InStrip = .34f;
    private const int Sparks = 22, Rays = 12;
    private static readonly Color Light = new("#ffe08a"), White = new("#fffbe8");
    private readonly LootCard _card;
    private readonly Color _colour;
    private readonly List<Vector2> _trail = [];
    private float _burst = -1, _landed = -1, _age;

    private Launched(KitTools kit, LootView loot)
    {
        (MouseFilter, _colour) = (MouseFilterEnum.Ignore, loot.Rarity is { } rarity ? RarityRim.Light(LootSigns.StarsOf(rarity)) : Light);
        AddChild(_card = new(kit, LootSigns.GainOf(loot), LootCard.Large));
        _card.Position = -LootCard.Large / 2;
    }

    /// <summary>Lays all of it down on the scene's clock.</summary>
    /// <param name="from">Out of what it comes, on the stage.</param>
    /// <param name="shows">Where it hangs to be read.</param>
    /// <param name="lands">It is in the strip.</param>
    /// <returns>When it has landed.</returns>
    public static double Fly(PlayTools tools, Timeline time, FrontLayer front, LootView loot, double at, Vector2 from, Vector2 shows, Action lands)
    {
        Launched one = front.Later(new Launched(tools.Kit, loot));
        double springs = at + Shoots, snaps = springs + Springs + Hangs, landed = snaps + Snaps;
        time.At(at, () =>
        {
            front.AddChild(one);
            tools.Heard?.Play("start/throw", Hearing.Of(Units.Loudness.Normal), 1.25f);
        });
        time.Over(at, Shoots, share =>
        {
            float gone = 1 - MathF.Pow(1 - share, 2.4f);
            one.Goes(from.Lerp(shows, gone) - new Vector2(0, Bows * MathF.Sin(share * MathF.PI)), Mathf.Lerp(.15f, TooLarge, gone), (1 - share) * -.5f);
        });
        time.At(springs, () =>
        {
            one._burst = 0;
            tools.Heard?.At(loot.Rarity is { } rarity ? $"loot/{rarity}" : loot.HowMuch >= Amount.Of(Much) ? "gold-much" : "gold-few");
        });
        time.Over(springs, Springs, share => one.Goes(shows, 1 + (TooLarge - 1) * MathF.Cos(share * MathF.PI * 1.5f) * (1 - share), 0));
        time.Over(springs, Springs + Hangs, share => one._burst = share);
        // A step back before it goes, as with everything that is thrown.
        time.Over(snaps, Snaps, share =>
        {
            float gone = Curves.Leaves(share) - .12f * MathF.Sin(share * MathF.PI) * (1 - share);
            one.Goes(shows.Lerp(SquadStrip.LootAt, gone), Mathf.Lerp(1, InStrip, Math.Max(0, gone)), .2f * gone);
        });
        time.At(landed, () =>
        {
            one._card.Visible = false;
            tools.Heard?.At("prize-lands");
            lands();
        });
        time.Over(landed, Rings, share =>
        {
            one._landed = share;
            one.QueueRedraw();
            if (share >= 1) one.QueueFree();
        });
        return landed;
    }

    /// <summary>So much gold is heard as much.</summary>
    private const int Much = 100;

    private void Goes(Vector2 at, float large, float turned)
    {
        if (at.DistanceTo(Position) > 4) _trail.Add(Position);
        if (_trail.Count > 7) _trail.RemoveAt(0);
        (Position, _card.Scale, _card.Rotation) = (at, Vector2.One * large, turned);
        QueueRedraw();
    }

    public override void _Process(double delta)
    {
        _age += (float)delta;
        if (_trail.Count > 0) _trail.RemoveAt(0);
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_landed >= 0)
        {
            DrawArc(Vector2.Zero, 46 + 218 * _landed, 0, MathF.Tau, 64, _colour with { A = 1 - _landed }, 6 * (1 - _landed) + 1, antialiased: true);
            DrawCircle(Vector2.Zero, 80 * (1 - _landed), White with { A = .5f * (1 - _landed) }, antialiased: true);
            return;
        }
        for (int point = 1; point < _trail.Count; point++) DrawLine(_trail[point - 1] - Position, _trail[point] - Position, _colour with { A = .5f * point / _trail.Count }, 16 + point * 14, antialiased: true);
        if (_burst < 0) return;
        float wide = 1 - MathF.Pow(1 - Math.Min(1, _burst * 4), 3), clear = Math.Clamp((1 - _burst) * 4, 0, 1);
        for (int ray = 0; ray < Rays; ray++)
        {
            float angle = ray * MathF.Tau / Rays + _age * .5f, far = (230 + ray % 3 * 60) * wide;
            DrawPolygon([Vector2.Zero, Vector2.FromAngle(angle - .09f) * far, Vector2.FromAngle(angle + .09f) * far], [_colour with { A = .55f * clear }, _colour with { A = 0 }, _colour with { A = 0 }]);
        }
        // A ring as it springs, then sparks that twinkle around it.
        if (_burst < .3f) DrawArc(Vector2.Zero, 90 + 260 * _burst / .3f, 0, MathF.Tau, 64, White with { A = 1 - _burst / .3f }, 12 * (1 - _burst / .3f) + 1, antialiased: true);
        for (int spark = 0; spark < Sparks; spark++)
        {
            float angle = spark * 2.399f, far = (150 + spark * 53 % 120) * (.4f + .6f * wide), twinkles = MathF.Max(0, MathF.Sin(_age * (6 + spark % 4) + spark * 1.7f)) * clear, size = (7 + spark % 4 * 4) * twinkles;
            Star(Vector2.FromAngle(angle) * far, size, spark % 3 == 0 ? _colour : White);
        }
    }

    private void Star(Vector2 at, float size, Color colour)
    {
        if (size < 1) return;
        DrawColoredPolygon([at + new Vector2(0, -size), at + new Vector2(size * .22f, -size * .22f), at + new Vector2(size, 0), at + new Vector2(size * .22f, size * .22f), at + new Vector2(0, size), at + new Vector2(-size * .22f, size * .22f), at + new Vector2(-size, 0), at + new Vector2(-size * .22f, -size * .22f)], colour);
    }
}
