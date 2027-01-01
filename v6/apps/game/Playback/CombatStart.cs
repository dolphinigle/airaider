using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Playback;

/// <summary>
/// As a fight begins two swords fly in from both sides and clash over the stage, and a ribbon says so (D-1103 point 4336, picture midquest-17; its timing:
/// experiments/E-0788). It lasts 1.3 seconds.
/// </summary>
internal sealed partial class CombatStart : Node2D
{
    /// <summary>Seconds: they meet, the ribbon unrolls for so long, all of it stands until then, and it is gone.</summary>
    private const double Meets = .2, Ribbon = .26, Unrolls = .18, Stands = 1.05, Ends = 1.3;
    private const float Down = 396, Long = 768, Raised = .72f, FarOff = 1380, Turned = 1.5f, RibbonDown = 142, BurstWide = 768, BurstFrom = 312f / 768, Shakes = 15.6f;
    private const int Sparks = 46;
    private static readonly Color Gold = new("#ffd97a"), Ember = new("#ff9a3c"), White = new("#fffff5"), Streak = new("#fff3c4");
    private readonly Node2D _flash = new(), _swords = new(), _burst = new();
    private readonly Node2D[] _each = [new(), new()];
    private readonly WonRibbon _ribbon;
    private float _now, _out;

    private CombatStart(KitTools kit)
    {
        _ribbon = new(kit, kit.Book.Say(Line.Of("playback/combat-start")), Down + RibbonDown);
        foreach ((int side, string name) in new[] { "red", "blue" }.Index())
        {
            // By the sizes they are cut out in. The blue one comes from the right and is turned over, so that both edges look up.
            float high = Long * (side == 0 ? 391f / 1444 : 367f / 1446);
            _each[side].AddChild(new PictureBox(kit, $"quest-ui/sword-{name}") { Position = new(-Long * .56f, -high / 2), Size = new(Long, high) });
            _swords.AddChild(_each[side]);
        }
        AddChild(_swords);
        _burst.AddChild(new Ornament(kit, "clash") { Position = new(-BurstWide / 2, -BurstWide * .52f), Size = new(BurstWide, BurstWide * 491 / 472) });
        (_burst.Position, _burst.Visible) = (new(BattleStage.Wide / 2, Down - 5), false);
        AddChild(_burst);
        AddChild(_ribbon);
        AddChild(_flash);
        _flash.Draw += Clash;
    }

    /// <summary>Lays it down on the clock, over the stage and under what is read.</summary>
    /// <returns>When the first blow may fall.</returns>
    public static double Play(PlayTools tools, Timeline time, BattleStage stage, Control front, double at)
    {
        CombatStart one = new(tools.Kit);
        time.At(at, () =>
        {
            front.AddChild(one);
            tools.Heard?.At("combat-start");
        });
        time.At(at + Meets, () => tools.Heard?.At("swords-clash"));
        time.Over(at, Ends, share =>
        {
            one.Goes((float)(share * Ends));
            float since = (float)(share * Ends - Meets), strong = since is > 0 and < .22f ? (1 - since / .22f) * Shakes : 0;
            stage.Shake = new(MathF.Sin(since * 95) * strong, MathF.Cos(since * 80) * strong * .7f);
            if (share >= 1) one.QueueFree();
        });
        // Whoever presses wants to fight.
        time.Step(at, at + Ends);
        return at + Ends;
    }

    private void Goes(float now)
    {
        (_now, _out) = (now, Math.Clamp((now - (float)Stands) / (float)(Ends - Stands), 0, 1));
        float comes = Math.Min(1, now / (float)Meets), since = now - (float)Meets, away = (1 - comes * comes) * FarOff + _out * _out * FarOff * 1.13f;
        float springs = since > 0 ? MathF.Exp(-since * 13) * MathF.Cos(since * 42) * .1f : 0;
        for (int side = 0; side < 2; side++)
        {
            float way = side == 0 ? -1 : 1;
            (_each[side].Position, _each[side].Rotation) = (new(BattleStage.Wide / 2 + way * away, Down + (1 - comes) * 156), (side == 0 ? -Raised : MathF.PI + Raised) + way * ((1 - comes) * Turned - springs));
            _each[side].Scale = new(1, side == 0 ? 1 : -1);
        }
        // The drawn burst grows where they meet, and is gone as the ribbon lies.
        float grows = 1 - MathF.Pow(1 - Math.Clamp(since / .42f, 0, 1), 3);
        (_burst.Visible, _burst.Scale, _burst.Rotation, _burst.Modulate) = (since > 0, Vector2.One * Mathf.Lerp(BurstFrom, 1, grows), 0, new(1, 1, 1, 1 - Math.Clamp(since / .42f, 0, 1)));
        _swords.Modulate = new(1, 1, 1, 1 - _out * .6f);
        float unrolls = Math.Clamp((now - (float)Ribbon) / (float)Unrolls, 0, 1);
        _ribbon.Visible = unrolls > 0;
        (_ribbon.In, _ribbon.Lands) = (Math.Min(unrolls, 1 - _out), Math.Clamp((now - (float)Ribbon - .05f) / .16f, 0, 1));
        QueueRedraw();
        _flash.QueueRedraw();
    }

    public override void _Draw()
    {
        if (_now >= Meets && _out <= 0) return;
        // So fast that the air is drawn.
        for (int side = 0; side < 2; side++)
            for (int streak = 0; streak < 4; streak++)
                DrawRect(new(_each[side].Position + new Vector2(side == 0 ? -504 : 72, -72 + streak * 46), new(432, 6 - streak)), Streak with { A = .5f * (1 - _out) });
    }

    /// <summary>The flash where they meet, a ring that widens, and sparks that fall.</summary>
    private void Clash()
    {
        float since = _now - (float)Meets;
        if (since is < 0 or > .7f) return;
        Vector2 middle = new(BattleStage.Wide / 2, Down - 5);
        float flash = 1 - Math.Min(1, since / .16f), wide = Math.Min(1, since / .38f);
        if (flash > 0) _flash.DrawCircle(middle, 150, White with { A = flash * .5f }, antialiased: true);
        if (wide < 1) _flash.DrawArc(middle, 72 + 516 * (1 - MathF.Pow(1 - wide, 3)), 0, MathF.Tau, 90, Gold with { A = 1 - wide }, 17 * (1 - wide) + 1, antialiased: true);
        for (int spark = 0; spark < Sparks; spark++)
        {
            float lasts = .25f + Thrown(spark, 3) * .4f, life = since / lasts;
            if (life >= 1) continue;
            float angle = Thrown(spark, 1) * MathF.Tau, from = (456 + Thrown(spark, 2) * 1080) * since * (1 - life * .4f), to = from + 55 * (1 - life), falls = 600 * since * since;
            _flash.DrawLine(middle + Vector2.FromAngle(angle) * from + new Vector2(0, falls), middle + Vector2.FromAngle(angle) * to + new Vector2(0, falls), spark % 3 == 0 ? White : spark % 3 == 1 ? Gold : Ember, (2.4f + Thrown(spark, 4) * 4.8f) * (1 - life), antialiased: true);
        }
    }

    private static float Thrown(int spark, int what)
    {
        float wave = MathF.Sin(spark * 127.1f + what * 311.7f) * 43758.5f;
        return wave - MathF.Floor(wave);
    }
}
