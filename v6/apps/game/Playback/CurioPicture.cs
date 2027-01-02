using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Effects;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;
using Misfits.Quests;

namespace Misfits.Game.Playback;

/// <summary>A curio where the squad meets it, as it was and as it is when somebody has done with it.</summary>
internal sealed partial class CurioPicture : Node2D
{
    /// <param name="Height">In centimetres, of the whole picture as it was.</param>
    /// <param name="Feet">Where a wall that lies across the floor touches it, from end to end, in shares of the picture.</param>
    /// <param name="Rooms">How a wall stands in each of its rooms ("r3"): its far foot on that room's floor, its near end under the strip if need be (D-1103 point 4355).</param>
    private sealed record Measured(float Height, Ground? Ground, Stand? Stand, float[][]? Feet, Dictionary<string, InRoom>? Rooms);
    /// <param name="Y">This height of the picture lies on the line, in place of the ground's middle.</param>
    /// <param name="X">And so far from its left side it stands.</param>
    private sealed record Stand(float Y, float? X);
    private sealed record InRoom(float Height, float Y, float X);
    /// <summary>What of the picture stands on the floor: an ellipse, in shares of the picture.</summary>
    private sealed record Ground(float X, float Y, float W, float H);
    private static readonly Ground Usual = new(.5f, .97f, .9f, .08f);

    /// <summary>The middle of its ground lies here on the stage's width, and on the line where everybody stands (E-0676, E-0787).</summary>
    private const float Stands = .74f, Widest = .6f * BattleStage.Wide, Person = 178;
    /// <summary>What lies lower is under the strip: a blow on it is shown here instead.</summary>
    private const float Lowest = 870;
    private static readonly GradientTexture2D Shade = new() { Width = 64, Height = 64, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [new(.05f, .03f, .07f, .7f), new(.05f, .03f, .07f, 0)], Offsets = [.3f, 1] } };
    private readonly Picture _before, _after;
    private readonly Vector2 _size, _stands, _foot;
    private readonly Ground _ground;
    private readonly Marks.Curio? _marks;
    // From top to bottom, in thousandths of its width; below 0 nothing is painted there.
    private readonly int[] _edge;
    private readonly EffectPlayer _moves = new();
    private readonly CutOut _cutBefore = new(), _cutAfter = new();
    private float _done;

    /// <param name="room">"q030-r10".</param>
    /// <param name="isPrize">There is something to win; otherwise it bars the way or threatens.</param>
    public CurioPicture(KitTools kit, string curio, string? room, CurioIs what, bool isPrize, float sharpness)
    {
        (_before, _after) = (Shown("before"), Shown("after"));
        Measured? measured = kit.Tables.Find<Dictionary<string, Measured>>("places/quests/curio-sizes")?.GetValueOrDefault(curio);
        InRoom? here = room is null ? null : measured?.Rooms?.GetValueOrDefault(room[(room.LastIndexOf('-') + 1)..]);
        _ground = measured?.Ground ?? Usual;
        float high = (here?.Height ?? measured?.Height ?? HighOf(what, isPrize) * Person) * BattleStage.Centimetre;
        Vector2 whole = _before.Size;
        float scale = Math.Min(high / whole.Y, Widest / whole.X);
        (_size, _stands, TextureFilter) = (whole * scale, new(Stands * BattleStage.Wide, BattleStage.Floor), TextureFilterEnum.LinearWithMipmaps);
        // The lowest point of its picture, seen from the middle of its ground: what lies nearer than the line comes towards the player.
        (Position, _foot) = (_stands, _size * new Vector2(.5f - (here?.X ?? measured?.Stand?.X ?? _ground.X), 1 - (here?.Y ?? measured?.Stand?.Y ?? _ground.Y)));
        _marks = Marks.OfCurio(kit.Tables, curio);
        _edge = kit.Tables.Find<Dictionary<string, int[]>>("places/quests/curio-edges")?.GetValueOrDefault(curio) ?? [0];
        LiesAcross = measured?.Feet is not null;
        if (measured?.Feet is [[var x, var y], [var toX, var toY]])
        {
            Shadow under = Shadow.Between(OnIt(x, y), OnIt(toX, toY));
            under.ShowBehindParent = true;
            AddChild(under);
        }
        foreach (Node part in new Node[] { _cutBefore, _cutAfter, _moves }) AddChild(part);
        Moves(_before, _marks?.Before);
        foreach (Picture one in new[] { _before, _after })
        {
            one.Drawn = scale * sharpness;
            one.Changed += QueueRedraw;
        }

        Picture Shown(string how) => kit.Pictures.Show($"curios/{curio}/{how}", sharpness);
    }

    /// <summary>Of its picture, painted there or not.</summary>
    public float Left => _stands.X + _foot.X - _size.X / 2;
    /// <summary>From the back of the room to the front. Whoever tries it stays beside it, so that its far foot is seen.</summary>
    public bool LiesAcross { get; }
    public float Wide => _size.X;
    public float High => _size.Y;
    /// <summary>Where its paint begins between these two heights of the stage. Nothing of it is that high: where it begins at all.</summary>
    public float EdgeBetween(float top, float low)
    {
        float band = _size.Y / _edge.Length, above = _stands.Y + _foot.Y - _size.Y;
        int[] all = [.. _edge.Where(at => at >= 0)], there = [.. _edge.Where((at, number) => at >= 0 && above + (number + 1) * band > top && above + number * band < low)];
        return Left + _size.X * (there.Length > 0 ? there.Min() : all.Min()) / 1000f;
    }

    /// <summary>Of it, on the stage.</summary>
    public Vector2 Middle => _stands + _foot - new Vector2(0, _size.Y * .5f);
    /// <summary>It trembles: how far it is beside its place.</summary>
    public float Shakes { set => Position = _stands + new Vector2(value, 0); }
    /// <summary>1: what it is afterwards.</summary>
    public float Done
    {
        set
        {
            if (_done < .5f && value >= .5f)
            {
                _moves.Clear();
                Moves(_after, _marks?.After);
            }
            _done = value;
            QueueRedraw();
        }
    }

    /// <summary>Where this skill touches it, on the stage, and what comes off it there. None: nobody has marked it.</summary>
    /// <param name="skill">Its key: "roguery".</param>
    public (Vector2 At, string? Burst, Color? Colour)? HitOf(string skill)
    {
        if (_marks?.Hits?.FirstOrDefault(hit => hit.Skill.Replace(' ', '-').Equals(skill, StringComparison.OrdinalIgnoreCase)) is not { } hit) return null;
        Vector2 at = _stands + OnIt(hit.X, hit.Y);
        return (at with { Y = Math.Min(at.Y, Lowest) }, hit.Burst, hit.Color is { } colour ? new(colour) : null);
    }

    /// <summary>What is painted there moves all the while.</summary>
    private void Moves(Picture picture, Marks.Mark[]? marks)
    {
        foreach (Effect one in Marks.On(picture, LiesOf(picture), BattleStage.Centimetre, marks ?? [], isWorking: false)) _moves.Play(one);
    }

    /// <summary>A place on the picture as it was, in shares of it, seen from where it stands.</summary>
    private Vector2 OnIt(float x, float y) => LiesOf(_before).Position + new Vector2(x, y) * LiesOf(_before).Size;

    /// <summary>Where one of its two pictures lies.</summary>
    private Rect2 LiesOf(Picture one)
    {
        Vector2 size = (Vector2)one.Size * (_size.Y / _before.Size.Y);
        return new(_foot - new Vector2(size.X / 2, size.Y), size);
    }

    public override void _ExitTree()
    {
        foreach (Picture one in new[] { _before, _after })
        {
            one.Changed -= QueueRedraw;
            one.Dispose();
        }
    }

    public override void _Draw()
    {
        // It lies on the ground where it stands.
        Vector2 ground = _size * new Vector2(_ground.W, _ground.H) * 1.25f;
        if (!LiesAcross) DrawTextureRect(Shade, new(OnIt(_ground.X, _ground.Y) - ground / 2, ground), false);
        _cutBefore.Shows(_before, LiesOf(_before), 1 - _done);
        _cutAfter.Shows(_after, LiesOf(_after), _done);
    }

    /// <summary>One of its two pictures, with a dark line round it like the people's.</summary>
    private sealed partial class CutOut : Node2D
    {
        private static readonly Shader Lined = GD.Load<Shader>("res://Playback/cutout.gdshader");
        // On the stage.
        private const float Line = 3.6f;
        private readonly ShaderMaterial _look = new() { Shader = Lined };
        private Texture2D? _open;
        private Rect2 _lies;
        private float _clear;

        public CutOut() => Material = _look;

        public void Shows(Picture one, Rect2 lies, float clear)
        {
            (_open, _lies, _clear) = (one.Texture, lies, clear);
            _look.SetShaderParameter("reach", new Vector2(Line, Line) / lies.Size);
            QueueRedraw();
        }

        public override void _Draw()
        {
            if (_clear <= 0 || _open is not { } open) return;
            // A little more than the picture, for a line where it was cut off at its very edge.
            Vector2 size = open.GetSize(), more = size * new Vector2(Line, Line) / _lies.Size;
            DrawTextureRectRegion(open, _lies.Grow(Line), new(-more, size + 2 * more), new(1, 1, 1, _clear), clipUV: false);
        }
    }

    // Of one that nobody has measured: how high one of its kind is, in people (Claude's).
    private static float HighOf(CurioIs what, bool isPrize) => what switch { CurioIs.Person => 1, CurioIs.Animal => .8f, _ => isPrize ? .9f : 1.25f };
}
