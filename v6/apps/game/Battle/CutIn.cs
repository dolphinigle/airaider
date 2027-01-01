using Godot;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Battle;

/// <summary>One of ours bursts out of a slanted band in the colour of their rarity as they strike, with their name and the move's (picture midquest-6).</summary>
internal sealed partial class CutIn : Node2D
{
    private const float LeftTop = 244, RightTop = 92, High = 150, Lines = 5, NameAt = 1060, Larger = 2.7f, HeadAt = 92, Stands = 560;
    private const int Motes = 26, MoveLetters = 78, NameLetters = 36;
    private static readonly Color Ground = new("#120c14f2"), Gold = new("#ffd97a");
    private readonly string _name, _move;
    private readonly Color _rim;
    private readonly Node2D _window = new();
    private readonly Actor _who;
    private float _in, _age;

    public CutIn(KitTools kit, string sheet, string name, string move, Color rim, float sharpness)
    {
        (_name, _move, _rim, Visible) = (name, move, rim, false);
        _who = new(kit, sheet, 3, BattleStage.Centimetre * Larger, looksLeft: false, sharpness);
        Polygon2D cut = new() { Polygon = [new(0, -400), new(BattleStage.Wide, -400), new(BattleStage.Wide, RightTop + High), new(0, LeftTop + High)], ClipChildren = CanvasItem.ClipChildrenMode.Only };
        AddChild(_window);
        _window.AddChild(cut);
        cut.AddChild(_who);
    }

    /// <summary>1: it has faded away where it stood.</summary>
    public float Gone { set => Modulate = new(1, 1, 1, 1 - value); }

    /// <summary>0: it isn't there, 1: it stands across the stage.</summary>
    public float In
    {
        set
        {
            _in = value;
            (Visible, Modulate) = (value > 0, new(1, 1, 1, Math.Min(1, value * 1.6f)));
            _who.Position = new(Stands - 900 * (1 - value), HeadAt + _who.Tall * _who.Centimetre);
            QueueRedraw();
        }
    }

    public void Takes(string pose) => _who.Take(pose);

    public override void _Process(double delta)
    {
        if (!Visible) return;
        _age += (float)delta;
        _who.Pass((float)delta);
        QueueRedraw();
    }

    public override void _Draw()
    {
        float wide = BattleStage.Wide * _in;
        float Down(float across) => Mathf.Lerp(LeftTop, RightTop, across / BattleStage.Wide);
        DrawColoredPolygon([new(0, Down(0)), new(wide, Down(wide)), new(wide, Down(wide) + High), new(0, Down(0) + High)], Ground);
        foreach (float edge in new[] { 0, High })
        {
            DrawLine(new(0, Down(0) + edge), new(wide, Down(wide) + edge), Colours.Ink, Lines + 6, antialiased: true);
            DrawLine(new(0, Down(0) + edge), new(wide, Down(wide) + edge), _rim, Lines, antialiased: true);
        }
        for (int mote = 0; mote < Motes; mote++)
        {
            float speed = 300 + 97 * (mote * 7 % 11), across = (mote * 191 + _age * speed) % BattleStage.Wide, far = mote * 53 % (int)High;
            if (across < wide) DrawLine(new(across, Down(across) + far), new(across + 46, Down(across + 46) + far), Gold with { A = .18f + .06f * (mote % 6) }, 2 + mote % 3, antialiased: true);
        }
        if (_in < .6f) return;
        float slant = (RightTop - LeftTop) / BattleStage.Wide;
        DrawSetTransform(new(NameAt, Down(NameAt) + 42), slant);
        Write(_name, NameLetters, Colours.OnDark, 8);
        DrawSetTransform(new(NameAt + 22, Down(NameAt) + 42 + MoveLetters * .98f), slant);
        Write(_move, MoveLetters, Gold, 16);

        void Write(string text, int size, Color ink, int outline)
        {
            Font font = Type.Of(Weight.Heavy, isSlanted: true);
            DrawStringOutline(font, Vector2.Zero, text, fontSize: size, size: outline, modulate: Colours.Ink);
            DrawString(font, Vector2.Zero, text, fontSize: size, modulate: ink);
        }
    }
}
