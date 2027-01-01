using Godot;
using Misfits.Game.Effects;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Game.Pictures;

namespace Misfits.Game.Battle;

/// <summary>Somebody on the stage, in one of the poses of their sheet. They stand on their own origin; who looks to the left is mirrored, since every sheet looks right.</summary>
internal sealed partial class Actor : Node2D
{
    private const float Around = .06f;
    private static readonly Shader Shader_ = GD.Load<Shader>("res://Battle/actor.gdshader");
    private readonly Figures _figures;
    private readonly string _sheet;
    private readonly ShaderMaterial _look = new() { Shader = Shader_ };
    private readonly Body _body;
    private readonly Picture _picture;
    private readonly long _number;
    private readonly float _high;
    private Pose _pose = null!;

    /// <param name="sheet">"people/orc-man/cooking-2", "enemies/bandits-rogue-boss-a".</param>
    /// <param name="number">Theirs. No two breathe in step.</param>
    /// <param name="centimetre">How long one is on this stage.</param>
    public Actor(KitTools kit, string sheet, long number, float centimetre, bool looksLeft, float sharpness)
    {
        (_figures, _sheet, _number, Centimetre, LooksLeft) = (new(kit.Tables), sheet, number, centimetre, looksLeft);
        Marks = Battle.Sheet.Of(kit.Tables, sheet);
        PerPoint = centimetre / _figures.OnSheet(sheet, "idle").PerCentimetre;
        _picture = kit.Pictures.Show($"figures/{sheet}", PerPoint * sharpness);
        _picture.Changed += Fill;
        _high = (FeetOf("idle").Y - Math.Max(0, Marks.Point("idle", "crown")?.Y ?? 0)) * PerPoint;
        AddChild(new Shade { Wide = 46 * centimetre });
        AddChild(_body = new(_picture) { Material = _look, TextureFilter = TextureFilterEnum.LinearWithMipmaps });
        AddChild(Aura);
        Take("idle");
    }

    public Sheet Marks { get; }
    /// <summary>What lies on them and goes where they go.</summary>
    public EffectPlayer Aura { get; } = new() { MostLasting = 2 };
    public Vector2 Home { get; init; }
    public float Centimetre { get; }
    public bool LooksLeft { get; }
    public string Pose { get; private set; } = "";
    /// <summary>How many units of the stage a point of the sheet is.</summary>
    public float PerPoint { get; }
    /// <summary>In centimetres, as they stand at rest.</summary>
    public float Tall => _high / Centimetre;

    /// <summary>Just over their head as they stand at rest: there their bars are, whatever they do.</summary>
    public Vector2 Above => Position + _body.Position - new Vector2(0, _high);

    public float White { set => _look.SetShaderParameter("white", value); }
    public Color Tint { set => _look.SetShaderParameter("tint", value); }
    /// <summary>Leaning back, in radians; and where the picture is beside where they stand.</summary>
    public float Lean { set => _body.Rotation = value; }
    public Vector2 Off { set => (_body.Position, Aura.Position) = (value, value); }

    /// <param name="like">The place of this picture is that of another one of a pair, so that nobody jumps: the blow lies where the wind-up says.</param>
    public void Take(string pose, string? like = null)
    {
        Pose = pose;
        _pose = _figures.OnSheet(_sheet, pose);
        Vector2 size = _pose.Box.Size, feet = like is null ? FeetOf(pose) : FeetOf(like) - Marks.ShiftOf(like);
        _body.Area = new Rect2(Vector2.Zero, size).Grow(Math.Max(size.X, size.Y) * Around);
        _body.Feet = feet;
        _body.Scale = new(LooksLeft ? -PerPoint : PerPoint, PerPoint);
        Breathing.Dress(_look, _pose, _number);
        _look.SetShaderParameter("box", new Vector4(0, 0, size.X, size.Y));
        _look.SetShaderParameter("area", new Vector4(_body.Area.Position.X, _body.Area.Position.Y, _body.Area.Size.X, _body.Area.Size.Y));
        _look.SetShaderParameter("breathes", pose == "idle" ? 1f : 0);
        Fill();
    }

    /// <summary>A place in the picture they show now, on the stage.</summary>
    /// <param name="at">In the points of the picture.</param>
    public Vector2 OnStage(Vector2 at) => Position + _body.Position + (at - _body.Feet) * _body.Scale;

    public Vector2 PointOf(string name) => OnStage(Marks.Point(Pose, name) ?? Marks.Point(Pose, "chest") ?? _pose.Box.Size / 2);

    /// <summary>The same from where they will stand, in another picture of a pair.</summary>
    public Vector2 From(Vector2 stands, string pose, Vector2 at) => stands + (at - FeetOf(pose)) * new Vector2(LooksLeft ? -PerPoint : PerPoint, PerPoint);

    public override void _ExitTree()
    {
        _picture.Changed -= Fill;
        _picture.Dispose();
    }

    private Vector2 FeetOf(string pose) => new(Marks.Point(pose, "ground")?.X ?? Marks.Poses[pose].Size[0] / 2, Marks.Poses[pose].Low * Marks.Poses[pose].Size[1]);

    private void Fill()
    {
        if (_pose is null) return;
        Vector2 whole = _picture.Size;
        _look.SetShaderParameter("cell", new Vector4(_pose.Box.Position.X / whole.X, _pose.Box.Position.Y / whole.Y, _pose.Box.Size.X / whole.X, _pose.Box.Size.Y / whole.Y));
        _body.QueueRedraw();
    }

    private sealed partial class Body(Picture picture) : Node2D
    {
        public Rect2 Area { get; set; }
        public Vector2 Feet { get; set; }

        public override void _Draw()
        {
            if (picture.Texture is { } open) DrawTextureRect(open, new(Area.Position - Feet, Area.Size), false);
        }
    }

    /// <summary>The shadow under their feet.</summary>
    private sealed partial class Shade : Node2D
    {
        private static readonly GradientTexture2D Soft = new() { Width = 64, Height = 64, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [new(.06f, .03f, .08f, .62f), new(.06f, .03f, .08f, 0)], Offsets = [.2f, 1] } };
        public float Wide { get; init; }
        public override void _Draw() => DrawTextureRect(Soft, new(-Wide, -Wide * .17f, Wide * 2, Wide * .34f), false);
    }
}
