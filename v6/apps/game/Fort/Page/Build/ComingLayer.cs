using Godot;
using Misfits.Fort;
using Misfits.Game.Battle;
using Misfits.Game.Effects;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>
/// Something new comes to one place of the fort, and is seen coming. Meanwhile the fort's own picture stays as it was; what has come stands here until the fort
/// has its new picture (<see cref="Stands"/>). A press ends it at once.
/// </summary>
internal sealed partial class ComingLayer : Control
{
    // Of the place: how far the cloth hangs over its edges. Of the cloth: where the tools work, and how large they are. Of the place's height: one centimetre.
    private const float Beside = .04f, Over = .05f, HammerDown = .78f, HammerTall = .46f, SawWide = .34f, SawDown = .5f, SawGoes = .075f, PerCentimetre = 1 / 330f;
    private static readonly float[] Hammers = [.27f, .73f];
    private static readonly Color Behind = new(.16f, .09f, .05f, .42f);
    private readonly FortStage _stage;
    private readonly Picture _cloth, _hammer, _saw;
    private readonly EffectPlayer _air = new();
    private readonly KitTools _kit;
    private Under? _under;

    private sealed record Under(Coming How, Spot Where, Picture New, Timeline Time, Action Over, TaskCompletionSource Done)
    {
        public bool IsOver { get; set; }
    }

    public ComingLayer(KitTools kit, FortStage stage)
    {
        (_kit, _stage, MouseFilter) = (kit, stage, MouseFilterEnum.Ignore);
        (_cloth, _hammer, _saw) = (kit.Pictures.Show("fort/shared/drape", .5f), kit.Pictures.Show("quest-ui/flying/hammer", .5f), kit.Pictures.Show("fort/shared/saw", .5f));
        AddChild(_air);
    }

    /// <summary>Done when the fort may show what has come.</summary>
    public Task Came => _under?.Done.Task ?? Task.CompletedTask;

    /// <param name="picture">What comes, as it will look in its place.</param>
    /// <param name="over">It has come.</param>
    public void Begin(Coming how, Spot where, string picture, Action over)
    {
        Clear();
        Timeline time = new();
        _under = new(how, where, _kit.Pictures.Show(picture, _stage.Scaling), time, over, new());
        foreach ((double at, string sound) in how.Heard) time.At(at, () => _kit.Sound(sound));
        foreach (Coming.Dust dust in how.Flies) time.At(dust.At, () => Fly(dust));
        time.At(how.Lasts, End);
        MouseFilter = MouseFilterEnum.Stop;
    }

    /// <summary>At once to its end.</summary>
    public void End()
    {
        if (_under is not { IsOver: false } under) return;
        under.IsOver = true;
        MouseFilter = MouseFilterEnum.Ignore;
        under.Done.SetResult();
        under.Over();
    }

    /// <summary>The fort shows by itself what has come. Another thing that is still coming goes on.</summary>
    public void Stands()
    {
        if (_under is { IsOver: true }) Clear();
    }

    /// <summary>Nothing is seen here any more; what was still coming has come.</summary>
    public void Clear()
    {
        End();
        _under?.New.Dispose();
        _under = null;
        QueueRedraw();
    }

    public override void _ExitTree()
    {
        _under?.New.Dispose();
        _cloth.Dispose();
        _hammer.Dispose();
        _saw.Dispose();
    }

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is not InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.Left }) return;
        AcceptEvent();
        End();
    }

    public override void _Process(double delta)
    {
        if (_under is not { } under) return;
        // The cloth isn't taken away from a picture that isn't open yet.
        bool waits = under.New.Texture is null && under.Time.Now + delta > (under.How.Drape?.Opens ?? under.How.Changes);
        if (!waits && !under.IsOver) under.Time.Pass(delta);
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_under is not { } under) return;
        Rect2 place = _stage.OnPage(FortLayout.FrameOf(under.Where));
        double now = under.IsOver ? under.How.Lasts : under.Time.Now;
        if (now >= under.How.Changes && under.New.Texture is { } room)
        {
            Hold(Shape.Landing(Share(now, under.How.Lands, under.How.Lasts)), place, new(place.GetCenter().X, place.End.Y));
            DrawTextureRect(room, place, false);
        }
        if (under.How.Drape is { } cloth && now < cloth.Falls + cloth.Lasts && _cloth.Texture is { } drape) Drape(drape, place, Share(now, cloth.Falls, cloth.Falls + cloth.Lasts));
        DrawSetTransform(Vector2.Zero);
    }

    private void Drape(Texture2D drape, Rect2 place, float share)
    {
        Rect2 cloth = place.GrowIndividual(place.Size.X * Beside, place.Size.Y * Over, place.Size.X * Beside, place.Size.Y * Over);
        Transform2D held = Hold(Shape.Drape(share), cloth, new(cloth.GetCenter().X, cloth.Position.Y));
        Color clear = Colors.White with { A = 1 - Math.Clamp((share - .85f) / .15f, 0, 1) };
        DrawTextureRect(drape, cloth, false, clear);
        // Nobody is seen: the tools work by themselves, as shadows on the cloth.
        if (share is < .23f or > .67f || _hammer.Texture is not { } hammer || _saw.Texture is not { } saw) return;
        float there = Math.Min(1, Math.Min(share - .23f, .67f - share) / .05f), beat = (share - .23f) / .44f;
        Color shadow = Behind with { A = Behind.A * there };
        Vector2 sawn = new(SawWide * cloth.Size.X, SawWide * cloth.Size.X * _saw.Size.Y / _saw.Size.X);
        DrawTextureRect(saw, new(cloth.Position + cloth.Size * new Vector2(.5f - SawGoes / 2 * MathF.Cos(beat * 5 * MathF.PI), SawDown) - sawn / 2, sawn), false, shadow);
        foreach ((int number, float across) in Hammers.Index())
        {
            // The handle's end is the left edge of its picture.
            float way = number == 0 ? 1 : -1, tall = cloth.Size.Y * HammerTall, wide = tall * _hammer.Size.Y / _hammer.Size.X, turned = Mathf.DegToRad(-13 - 27 * MathF.Cos(beat * 5 * MathF.PI)) * way;
            DrawSetTransformMatrix(held * new Transform2D(turned - MathF.PI / 2, new(1, way), 0, cloth.Position + cloth.Size * new Vector2(across, HammerDown)));
            DrawTextureRect(hammer, new(0, -wide / 2, tall, wide), false, shadow);
        }
    }

    /// <summary>All that is drawn from now on is held at this point, and pressed or drawn out from there.</summary>
    private Transform2D Hold(Shape shape, Rect2 thing, Vector2 at)
    {
        Transform2D held = new Transform2D(0, new(shape.Wide, shape.High), shape.Slant, at + new Vector2(shape.Across * thing.Size.X, shape.Down * thing.Size.Y)) * new Transform2D(0, -at);
        DrawSetTransformMatrix(held);
        return held;
    }

    private void Fly(Coming.Dust dust)
    {
        if (_under is not { } under) return;
        Rect2 place = _stage.OnPage(FortLayout.FrameOf(under.Where));
        Vector2 size = new(place.Size.X * dust.Wide, place.Size.Y * .08f);
        _air.Play(new(dust.Kind, new(place.Position + place.Size * new Vector2(dust.X, dust.Y) - size / 2, size), place.Size.Y * PerCentimetre) { For = .25f, IsStruck = dust.IsBurst });
    }

    private static float Share(double now, double from, double until) => (float)Math.Clamp((now - from) / (until - from), 0, 1);
}
