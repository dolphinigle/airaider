using Godot;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Battle;

/// <summary>Where a cut-in lies and how large whoever is in it.</summary>
/// <param name="LeftTop">How far down its upper edge begins at the left.</param>
/// <param name="Slant">How much it falls with each point to the right; below nothing: it rises.</param>
/// <param name="Head">Where the middle of their head is.</param>
internal sealed record CutInShape(float Wide, float High, float LeftTop, float Slant, Vector2 Head, float Larger, bool Burns)
{
    /// <summary>A move is announced: across the whole stage (picture midquest-6).</summary>
    public static readonly CutInShape Across = new(BattleStage.Wide, 152, 244, -.079f, new(520, 226), 2.5f, Burns: false);
    /// <summary>Beside a killing blow: in the upper left corner, its edges on fire (picture midquest-5).</summary>
    public static readonly CutInShape Corner = new(840, 220, 190, -.17f, new(430, 232), 1.65f, Burns: true);
}

/// <summary>One of ours bursts out of a slanted band as they strike, with the move's name.</summary>
internal sealed partial class CutIn : Node2D
{
    private const float Lines = 5;
    private const int Motes = 26, Flames = 34, MoveLetters = 78, CornerLetters = 60, NameLetters = 36;
    private static readonly Color Ground = new("#120c14f2"), Dusk = new("#5a1410"), Gold = new("#ffd97a"), Fire = new("#ff8a1e"), Brush = new("#b01f18");
    private readonly string _name, _move;
    private readonly Color _rim;
    private readonly CutInShape _shape;
    private readonly Actor _who;
    private readonly Vector2 _stands;
    private float _in, _age;

    public CutIn(KitTools kit, HeroLook look, CutInShape shape, float sharpness)
    {
        (_name, _move, _rim, _shape, Visible) = (look.Name, look.Move, look.Rim, shape, false);
        _who = new(kit, look.Sheet, 3, BattleStage.Centimetre * shape.Larger, looksLeft: false, sharpness);
        // Seen only over the band and above it: they break out of its upper edge.
        Polygon2D window = new() { Polygon = [new(0, -400), new(shape.Wide, -400), new(shape.Wide, Down(shape.Wide) + shape.High), new(0, Down(0) + shape.High)], ClipChildren = ClipChildrenMode.Only };
        AddChild(window);
        window.AddChild(_who);
        AddChild(new Front(this));
        _who.Take("attack");
        _who.Pass(1);
        // However they crouch or leap, their head is where it is to be.
        Vector2 head = _who.Marks.Point("attack", "head") ?? _who.Marks.Point("attack", "crown") ?? _who.Marks.Point("attack", "chest") ?? Vector2.Zero;
        _stands = shape.Head - _who.From(Vector2.Zero, "attack", head);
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
            _who.Position = _stands - new Vector2(700 * (1 - value), 0);
            QueueRedraw();
        }
    }

    public override void _Process(double delta)
    {
        if (!Visible) return;
        _age += (float)delta;
        _who.Position += new Vector2(16 * (float)delta, 0);
        QueueRedraw();
        GetChild<Front>(1).QueueRedraw();
    }

    public override void _Draw()
    {
        float wide = _shape.Wide * _in;
        if (_shape.Burns) Burn(wide);
        DrawColoredPolygon([new(0, Down(0)), new(wide, Down(wide)), new(wide - (_shape.Burns ? 60 : 0), Down(wide) + _shape.High), new(0, Down(0) + _shape.High)], _shape.Burns ? Dusk : Ground);
        foreach (float edge in new[] { 0, _shape.High })
        {
            DrawLine(new(0, Down(0) + edge), new(wide, Down(wide) + edge), Colours.Ink, Lines + 6, antialiased: true);
            DrawLine(new(0, Down(0) + edge), new(wide, Down(wide) + edge), _shape.Burns ? Gold : _rim, Lines, antialiased: true);
        }
        for (int mote = 0; mote < Motes; mote++)
        {
            float speed = 300 + 97 * (mote * 7 % 11), across = (mote * 191 + _age * speed) % _shape.Wide, far = mote * 53 % (int)_shape.High;
            if (across < wide - 50) DrawLine(new(across, Down(across) + far), new(across + 46, Down(across + 46) + far), Gold with { A = .18f + .06f * (mote % 6) }, 2 + mote % 3, antialiased: true);
        }
    }

    private float Down(float across) => _shape.LeftTop + _shape.Slant * across;

    /// <summary>Tongues of fire blown to the right along both edges.</summary>
    private void Burn(float wide)
    {
        for (int flame = 0; flame < Flames; flame++)
        {
            bool isAbove = flame % 2 == 0;
            float across = (flame * 83 % 100) / 100f * wide, flicker = .6f + .4f * MathF.Sin(_age * 17 + flame * 2.3f), side = isAbove ? -1 : 1, high = (26 + flame * 31 % 40) * flicker, long_ = 90 + flame * 47 % 110;
            Vector2 at = new(across, Down(across) + (isAbove ? 6 : _shape.High - 6));
            DrawColoredPolygon([at, at + new Vector2(long_ * .55f, side * high), at + new Vector2(long_, _shape.Slant * long_ + side * 5), at + new Vector2(long_ * .5f, -side * 5)], flame % 3 == 0 ? Gold : Fire);
        }
    }

    /// <summary>The names lie over whoever it is.</summary>
    private sealed partial class Front(CutIn of) : Node2D
    {
        public override void _Draw()
        {
            if (of._in < .6f) return;
            CutInShape shape = of._shape;
            float slant = MathF.Atan(shape.Slant);
            if (shape.Burns)
            {
                Font font = Type.Of(Weight.Heavy, isSlanted: true);
                float wide = font.GetStringSize(of._move, fontSize: CornerLetters).X, from = Math.Max(150, shape.Wide - wide - 40);
                DrawSetTransform(new(from, of.Down(from) + shape.High - 12), slant);
                DrawColoredPolygon([new(-70, -36), new(wide + 30, -50), new(wide + 74, -18), new(wide + 20, 24), new(-40, 30), new(-96, 4)], Brush);
                Write(of._move, CornerLetters, Gold, 14);
                return;
            }
            const float NameAt = 1060;
            DrawSetTransform(new(NameAt, of.Down(NameAt) + 42), slant);
            Write(of._name, NameLetters, Colours.OnDark, 8);
            DrawSetTransform(new(NameAt + 22, of.Down(NameAt) + 42 + MoveLetters * .98f), slant);
            Write(of._move, MoveLetters, Gold, 16);
        }

        private void Write(string text, int size, Color ink, int outline)
        {
            Font font = Type.Of(Weight.Heavy, isSlanted: true);
            DrawStringOutline(font, Vector2.Zero, text, fontSize: size, size: outline, modulate: Colours.Ink);
            DrawString(font, Vector2.Zero, text, fontSize: size, modulate: ink);
        }
    }
}
