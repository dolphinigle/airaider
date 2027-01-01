using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>Before the last fight the boss is there alone: his splash, which melts into the dark at its edges, with his name and all that he can do; the others are shadows (D-1103 point 184; picture midquest-3).</summary>
internal sealed partial class BossAppears : Node2D
{
    private const float Side = 850, From = 1070, Down = 72, Left = 300, Wide = 700, Top = 282, Bar = 268, Apart = 24, Lowest = 800;
    private static readonly Color Gold = new("#f6c453");
    private static readonly GradientTexture2D Smoke = new() { Width = 128, Height = 128, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [new("#d01530"), new("#8e0f24c0"), new("#5a0a1800")], Offsets = [0, .55f, 1] } };
    private readonly string _kind, _name, _auto;
    private readonly PictureBox _boss;
    private static readonly Shader Melts = new()
    {
        Code = "shader_type canvas_item; uniform float side; varying vec2 at; void vertex() { at = VERTEX / side; } void fragment() { COLOR.a *= smoothstep(0.0, 0.3, at.x) * smoothstep(1.0, 0.86, at.y) * smoothstep(0.0, 0.24, at.y); }",
    };
    private readonly Node2D _words = new();
    private readonly BossBar _bar;
    private readonly float _barDown;

    /// <param name="all">What all foes of the quest have.</param>
    public BossAppears(KitTools kit, FoeView boss, string name, Line kind, Seq<ModView> all)
    {
        (_auto, _name, _kind) = (kit.Book.Say(Line.Of("playback/auto")), name, $"{kit.Book.Say(Line.Of("playback/boss"))} · {kit.Book.Say(kind)}");
        ShaderMaterial melting = new() { Shader = Melts };
        melting.SetShaderParameter("side", Side);
        AddChild(_boss = new(kit, $"enemies/{boss.Drawn.Name}", fills: true) { Size = new(Side, Side), Position = new(From, Down), Material = melting });
        AddChild(_words);
        AddChild(_bar = new(kit, name) { Stands = new(Amount.Of(1), Amount.Of(1), Amount.Zero, IsDown: false) });
        // Fine golden lines over and under his name: the upright one of the strip, laid down.
        foreach (float line in new[] { Top - 20, Top + 122 }) _words.AddChild(new Ornament(kit, "divider") { Position = new(Left + Wide, line), Size = new(10, Wide), Rotation = MathF.PI / 2 });
        float down = Top + 180, apart = Math.Min(Apart, (Lowest - down - 84 - 70 * (boss.Mods.Count + all.Count)) / (1 + boss.Mods.Count + all.Count));
        Says(MoveSigns.Of(boss.Move.Name), boss.MoveName, boss.AboutMove, 84, TextSize.Title);
        foreach (ModView mod in boss.Mods.Concat(all)) Says(MoveSigns.OfMod(mod), mod.Name, mod.About, 70, TextSize.Heading, mod.Star);
        _barDown = Math.Min(down + 18, BattleStage.High - SquadStrip.High - 60);

        void Says(string icon, Line what, Line about, float side, TextSize size, Star? star = null)
        {
            _words.AddChild(new Ornament(kit, "round") { Position = new(Left + 10, down), Size = new(side, side) });
            _words.AddChild(new Icon(kit, icon, null) { CustomMinimumSize = Vector2.Zero, Position = new(Left + 10 + side * .17f, down + side * .17f), Size = new(side * .66f, side * .66f), Material = Colours.Edged });
            string called = kit.Book.Say(what);
            if (star is { } stars) _words.AddChild(new StarRow(stars) { Position = new(Left + side + 52 + Words.WidthOf(called, size, Weight.Heavy), down + 2), Size = new(5 * (float)size, (float)size) });
            _words.AddChild(new Words(called, size, Weight.Heavy) { Ink = Gold, GivesWay = true, Position = new(Left + side + 34, down - 4), Size = new(Wide - side, (int)size + 14) });
            _words.AddChild(new Words(kit, about, TextSize.Strong, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true, Position = new(Left + side + 34, down + (int)size + 6), Size = new(Wide - side, 36) });
            down += side + apart;
        }
    }

    /// <summary>0: he isn't there yet, 1: he stands there.</summary>
    public float In
    {
        set
        {
            float here = 1 - MathF.Pow(1 - value, 3);
            (Modulate, _boss.Position, _words.Position) = (new(1, 1, 1, Math.Min(1, value * 2)), new(From + 420 * (1 - here), Down), new(-240 * (1 - here), 0));
        }
    }

    /// <summary>1: he and his words are gone. His bar stays.</summary>
    public void Goes(float share)
    {
        SelfModulate = _boss.Modulate = _words.Modulate = new(1, 1, 1, 1 - share);
    }

    /// <summary>How much of the time to read is left.</summary>
    public float TimeLeft { set { field = value; QueueRedraw(); } get; } = 1;

    public override void _Draw()
    {
        DrawRect(new(0, 0, BattleStage.Wide, BattleStage.High), new(.02f, .02f, .06f, .35f));
        // Red smoke comes from behind him.
        DrawTextureRect(Smoke, new(From - 420, Down - 260, Side + 840, Side + 520), false);
        Write(_kind, new(Left + 34, Top + 20), TextSize.Heading, new("#e8c9a4"), Weight.Bold);
        Write(_name, new(Left, Top + 92), Fitting(), Gold, Weight.Heavy);
        Vector2 bar = new(Left + 120, _barDown);
        Write(_auto, new(Left + 34, _barDown + 13), TextSize.Plain, Colours.OnDark, Weight.Bold);
        DrawRect(new(bar, new(Bar, 8)), new("#4b4450"));
        DrawRect(new(bar, new(Bar * TimeLeft, 8)), Gold);
    }

    private int Fitting()
    {
        int size = 66;
        while (size > 34 && Type.Of(Weight.Heavy).GetStringSize(_name, fontSize: size).X > Wide + 40) size--;
        return size;
    }

    private void Write(string text, Vector2 at, TextSize size, Color ink, Weight weight) => Write(text, at, (int)size, ink, weight);

    private void Write(string text, Vector2 at, int size, Color ink, Weight weight)
    {
        Font font = Type.Of(weight);
        DrawStringOutline(font, at, text, fontSize: size, size: 12, modulate: Colours.Ink);
        DrawString(font, at, text, fontSize: size, modulate: ink);
    }
}

/// <summary>Which woodcut stands for a foe's move or mod. Those that nobody has drawn have the one that says nearest the same.</summary>
internal static class MoveSigns
{
    private static readonly Dictionary<string, string> Moves = new()
    {
        ["area-dot"] = "abilities/area-damage-over-time",
        ["pure-dot"] = "abilities/pure-damage-over-time",
        ["slow-pure-dot"] = "abilities/slow-damage-over-time",
        ["dot"] = "abilities/pure-damage-over-time",
        ["berserk"] = "attack-changes/berserking",
        ["execute"] = "attack-changes/executioner",
        ["guard"] = "attack-changes/guarded",
        ["heal"] = "quest-and-route/heals",
        ["empower"] = "abilities/inspire",
        ["mark"] = "marks-in-a-fight/marked",
        ["spikes"] = "quest-and-elite-mods/thorns",
        ["stun"] = "marks-in-a-fight/stunned",
        ["weaken"] = "marks-in-a-fight/weakened",
    };

    private static readonly Dictionary<string, string> Mods = new()
    {
        ["fast"] = "attack-changes/quick",
        ["poisonous"] = "attack-changes/poisonous",
        ["resistant"] = "quest-and-elite-mods/ironclad",
        ["strong"] = "attack-changes/potent",
        ["tough"] = "company-numbers/hp",
    };

    public static string Of(string move) => Moves.GetValueOrDefault(move, "abilities/" + move);
    public static string OfMod(ModView mod) => Mods.GetValueOrDefault(mod.Mod.Name, "quest-and-elite-mods/" + mod.Mod);
}
