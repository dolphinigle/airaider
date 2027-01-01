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
    private sealed record Measured(float Height, Ground? Ground, Stand? Stand);
    /// <summary>A wall drawn steeply across the way would climb into the sky. It is pushed level, its upright lines staying upright, until it stands on the road (D-1103 point 4335).</summary>
    /// <param name="Y">This height of the picture lies on the line, in place of the ground's middle.</param>
    /// <param name="Skew">In degrees; below nothing the left end comes down.</param>
    private sealed record Stand(float Y, float Skew);
    /// <summary>What of the picture stands on the floor: an ellipse, in shares of the picture. A wall drawn slantwise has a slanting one.</summary>
    /// <param name="Tilt">In degrees, the long side; below nothing it rises to the right.</param>
    private sealed record Ground(float X, float Y, float W, float H, float Tilt = 0);
    private static readonly Ground Usual = new(.5f, .97f, .9f, .08f);

    /// <summary>The middle of its ground lies here on the stage's width, and on the line where everybody stands (E-0676, E-0787).</summary>
    private const float Stands = .74f, Widest = .6f * BattleStage.Wide, Person = 178;
    private static readonly GradientTexture2D Shade = new() { Width = 64, Height = 64, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [new(.05f, .03f, .07f, .7f), new(.05f, .03f, .07f, 0)], Offsets = [.3f, 1] } };
    private readonly Picture _before, _after;
    private readonly Vector2 _size, _stands, _foot;
    private readonly Ground _ground;
    private readonly float _skew;
    private readonly Marks.Curio? _marks;
    private readonly EffectPlayer _moves = new();
    private float _done;

    /// <param name="isPrize">There is something to win; otherwise it bars the way or threatens.</param>
    public CurioPicture(KitTools kit, string curio, CurioIs what, bool isPrize, float sharpness)
    {
        (_before, _after) = (Shown("before"), Shown("after"));
        Measured? measured = kit.Tables.Find<Dictionary<string, Measured>>("places/quests/curio-sizes")?.GetValueOrDefault(curio);
        _ground = measured?.Ground ?? Usual;
        float high = (measured?.Height ?? HighOf(what, isPrize) * Person) * BattleStage.Centimetre;
        Vector2 whole = _before.Size;
        float scale = Math.Min(high / whole.Y, Widest / whole.X);
        (_size, _stands, TextureFilter) = (whole * scale, new(Stands * BattleStage.Wide, BattleStage.Floor), TextureFilterEnum.LinearWithMipmaps);
        // The lowest point of its picture, seen from the middle of its ground: what lies nearer than the line comes towards the player.
        (Position, _foot) = (_stands, _size * new Vector2(.5f - _ground.X, 1 - (measured?.Stand?.Y ?? _ground.Y)));
        _skew = MathF.Tan(Mathf.DegToRad(measured?.Stand?.Skew ?? 0));
        _marks = Marks.OfCurio(kit.Tables, curio);
        _moves.Transform = new(new(1, _skew), new(0, 1), Vector2.Zero);
        AddChild(_moves);
        Moves(_before, _marks?.Before);
        foreach (Picture one in new[] { _before, _after })
        {
            one.Drawn = scale * sharpness;
            one.Changed += QueueRedraw;
        }

        Picture Shown(string how) => kit.Pictures.Show($"curios/{curio}/{how}", sharpness);
    }

    /// <summary>Where whoever tries it stands.</summary>
    public float Left => _stands.X + _foot.X - _size.X / 2;
    public float Wide => _size.X;
    public float High => _size.Y;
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
        Vector2 at = LiesOf(_before).Position + new Vector2(hit.X, hit.Y) * LiesOf(_before).Size;
        return (_stands + at + new Vector2(0, at.X * _skew), hit.Burst, hit.Color is { } colour ? new(colour) : null);
    }

    /// <summary>What is painted there moves all the while.</summary>
    private void Moves(Picture picture, Marks.Mark[]? marks)
    {
        foreach (Effect one in Marks.On(picture, LiesOf(picture), BattleStage.Centimetre, marks ?? [], isWorking: false)) _moves.Play(one);
    }

    /// <summary>Where one of its two pictures lies, before it is laid level.</summary>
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
        float tilt = MathF.Atan(MathF.Tan(Mathf.DegToRad(_ground.Tilt)) + _skew);
        Vector2 ground = _size * new Vector2(_ground.W / MathF.Cos(tilt), _ground.H) * 1.25f;
        DrawSetTransform(new(0, _foot.Y - _size.Y * (1 - _ground.Y)), tilt);
        DrawTextureRect(Shade, new(-ground / 2, ground), false);
        DrawSetTransformMatrix(new(new(1, _skew), new(0, 1), Vector2.Zero));
        Print(_before, 1 - _done);
        Print(_after, _done);

        void Print(Picture one, float clear)
        {
            if (clear <= 0 || one.Texture is not { } open) return;
            DrawTextureRect(open, LiesOf(one), false, new(1, 1, 1, clear));
        }
    }

    // Of one that nobody has measured: how high one of its kind is, in people (Claude's).
    private static float HighOf(CurioIs what, bool isPrize) => what switch { CurioIs.Person => 1, CurioIs.Animal => .8f, _ => isPrize ? .9f : 1.25f };
}
