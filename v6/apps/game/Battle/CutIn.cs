using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Battle;

/// <summary>Where a cut-in lies and how large whoever is in it.</summary>
/// <param name="Wide">Across it whoever it is may be seen.</param>
/// <param name="LeftTop">How far down its upper edge begins at the left.</param>
/// <param name="Slant">How much it falls with each point to the right; below nothing: it rises.</param>
/// <param name="Head">Where the middle of their head is.</param>
internal sealed record CutInShape(float Wide, float High, float LeftTop, float Slant, Vector2 Head, float Larger, bool Burns)
{
    /// <summary>So wide is the drawn band of fire: whatever they swing isn't cut off before its end.</summary>
    public const float FireWide = 1240;
    /// <summary>A move is announced: across the whole stage (picture midquest-6).</summary>
    public static readonly CutInShape Across = new(BattleStage.Wide, 152, 244, -.079f, new(520, 226), 2.5f, Burns: false);
    /// <summary>Beside a killing blow: in the upper left corner, its edges on fire (picture midquest-5).</summary>
    public static readonly CutInShape Corner = new(FireWide, 94, 346, -.101f, new(400, 214), 1.65f, Burns: true);
}

/// <summary>One of ours bursts out of a slanted band as they strike, with the move's name.</summary>
internal sealed partial class CutIn : Node2D
{
    private const float Lines = 5, FireDown = 146;
    private const int Motes = 26, MoveLetters = 78, CornerLetters = 60, NameLetters = 36;
    private static readonly Color Gold = new("#ffd97a");
    private readonly string _name, _move;
    private readonly Color _rim;
    private readonly CutInShape _shape;
    private readonly Actor _who;
    private readonly Front _front;
    private readonly Vector2 _stands;
    private float _in, _age;

    public CutIn(KitTools kit, HeroLook look, CutInShape shape, float sharpness)
    {
        (_name, _move, _rim, _shape, Visible) = (look.Name, look.Move, look.Rim, shape, false);
        _who = new(kit, look.Sheet, 3, BattleStage.Centimetre * shape.Larger, looksLeft: false, sharpness);
        // The band itself is drawn: a dark one laid slantwise, or one on fire that rises by itself.
        AddChild(shape.Burns ? new Ornament(kit, "fire-band") { Position = new(-30, FireDown), Size = new(shape.Wide, shape.Wide * 408 / 1487), ShowBehindParent = true }
            : new Ornament(kit, "band") { Position = new(-90, shape.LeftTop - 8), Size = new(shape.Wide + 190, shape.High + 16), Rotation = MathF.Atan(shape.Slant), ShowBehindParent = true });
        // Seen only over the band and above it: they break out of its upper edge.
        Polygon2D window = new() { Polygon = [new(0, -400), new(shape.Wide, -400), new(shape.Wide, Down(shape.Wide) + shape.High), new(0, Down(0) + shape.High)], ClipChildren = ClipChildrenMode.Only };
        AddChild(window);
        window.AddChild(_who);
        AddChild(_front = new(this, kit));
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
        _front.QueueRedraw();
    }

    public override void _Draw()
    {
        float wide = _shape.Wide * _in;
        // Across the stage it has the colour of their rarity along both edges.
        if (!_shape.Burns)
            foreach (float edge in new[] { 0, _shape.High })
            {
                DrawLine(new(0, Down(0) + edge), new(wide, Down(wide) + edge), Colours.Ink, Lines + 6, antialiased: true);
                DrawLine(new(0, Down(0) + edge), new(wide, Down(wide) + edge), _rim, Lines, antialiased: true);
            }
        for (int mote = 0; mote < Motes; mote++)
        {
            float speed = 300 + 97 * (mote * 7 % 11), across = (mote * 191 + _age * speed) % _shape.Wide, far = mote * 53 % (int)_shape.High;
            if (across < wide - 50) DrawLine(new(across, Down(across) + far), new(across + 46, Down(across + 46) + far), Gold with { A = .18f + .06f * (mote % 6) }, 2 + mote % 3, antialiased: true);
        }
    }

    private float Down(float across) => _shape.LeftTop + _shape.Slant * across;

    /// <summary>The names lie over whoever it is, in the corner on a brush stroke.</summary>
    private sealed partial class Front : Node2D
    {
        private const float NameAt = 1060, MoveAt = 440;
        private readonly CutIn _of;
        private readonly Ornament? _stroke;
        private readonly Vector2 _move;

        public Front(CutIn of, KitTools kit)
        {
            CutInShape shape = of._shape;
            (_of, Rotation) = (of, MathF.Atan(shape.Slant));
            _move = new Vector2(MoveAt, of.Down(MoveAt) + shape.High + 46).Rotated(-Rotation);
            if (!shape.Burns) return;
            float wide = Type.Of(Weight.Heavy, isSlanted: true).GetStringSize(of._move, fontSize: CornerLetters).X;
            AddChild(_stroke = new(kit, "brush") { Position = _move + new Vector2(-88, -CornerLetters - 12), Size = new(wide + 190, CornerLetters + 52), ShowBehindParent = true });
        }

        public override void _Draw()
        {
            _stroke?.Visible = _of._in >= .6f;
            if (_of._in < .6f) return;
            if (_of._shape.Burns)
            {
                Write(_of._move, _move, CornerLetters, Gold, 14);
                return;
            }
            Vector2 at = new Vector2(NameAt, _of.Down(NameAt) + 42).Rotated(-Rotation);
            Write(_of._name, at, NameLetters, Colours.OnDark, 8);
            Write(_of._move, at + new Vector2(22, MoveLetters * .98f), MoveLetters, Gold, 16);
        }

        private void Write(string text, Vector2 at, int size, Color ink, int outline)
        {
            Font font = Type.Of(Weight.Heavy, isSlanted: true);
            DrawStringOutline(font, at, text, fontSize: size, size: outline, modulate: Colours.Ink);
            DrawString(font, at, text, fontSize: size, modulate: ink);
        }
    }
}
