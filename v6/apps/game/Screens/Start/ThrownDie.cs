using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens.Start;

/// <summary>
/// The large die on its cushion, before slowly turning rays (D-1103 point 4579). Who was rolled stands there at the press: the die only tumbles beside them, and the next press throws it anew.
/// </summary>
internal sealed partial class ThrownDie : Pressable
{
    private const double Long = .64, FlashLong = .6, Round = 60;
    private const float Unit = PaintedPage.Unit, High = 150 * Unit, Aside = 40 * Unit;
    // From its own corner, as they are painted: the page's places less its own.
    private static readonly Vector2 Corner = new(552, 508);
    private static readonly Rect2 Rays = On(482, 436, 430, 430), Cushion = On(372, 772, 650, 269), Shadow = On(600, 770, 194, 56);
    private static readonly GradientTexture2D Dark = new()
    {
        Width = 64,
        Height = 64,
        Fill = GradientTexture2D.FillEnum.Radial,
        FillFrom = new(.5f, .5f),
        FillTo = new(1, .5f),
        Gradient = new() { Colors = [new(.11f, .03f, .07f, .67f), new(.11f, .03f, .07f, 0)], Offsets = [0, 1] },
    };
    private double _turned, _thrown = Long, _flashed = FlashLong;
    private int _way = 1;

    public ThrownDie(KitTools kit, Action does) : base(kit, does) => (Tip, TextureFilter) = (new(Line.Of("start/roll")), TextureFilterEnum.LinearWithMipmaps);

    /// <summary>On the page.</summary>
    public static Rect2 Place => PaintedPage.At(552, 508, 290, 290);

    protected override string PressSound => "toggle";

    public void Throw() => (_thrown, _flashed, _way) = (0, FlashLong, Random.Shared.Next(2) * 2 - 1);

    public override void _Process(double delta)
    {
        if (!IsVisibleInTree()) return;
        _turned = (_turned + delta / Round) % 1;
        if (_thrown < Long)
        {
            _thrown += delta;
            if (_thrown >= Long) _flashed = 0;
        }
        else if (_flashed < FlashLong) _flashed += delta;
        QueueRedraw();
    }

    public override void _Draw()
    {
        float at = (float)Math.Min(1, _thrown / Long), high = HighAt(at), aside = MathF.Sin(at * MathF.PI) * -Aside * _way;
        float flash = (float)(_flashed / FlashLong), light = flash < .3f ? flash / .3f : (1 - flash) / .7f;
        Piece("rays", Rays, (float)_turned * Mathf.Tau, 1 + .35f * light, Colors.White * (1 + .5f * light));
        Piece("cushion", at < 1 && high < .05f ? Cushion with { Position = Cushion.Position + new Vector2(0, Cushion.Size.Y * .015f) } : Cushion, 0, 1, Colors.White);
        Rect2 shadow = new Rect2(Shadow.Position + new Vector2(aside, 0), Shadow.Size).Grow(-Shadow.Size.X * .2f * high);
        DrawTextureRect(Dark, shadow with { Size = new(shadow.Size.X, Shadow.Size.Y * (1 - high * .45f)), Position = new(shadow.Position.X, Shadow.Position.Y) }, false, new(1, 1, 1, 1 - high * .55f));
        float round = _way * MathF.Pow(1 - Math.Min(1, at / .88f), 1.6f) * -Mathf.DegToRad(330);
        DrawSetTransform(Size / 2 + new Vector2(aside, -high * High), round, Vector2.One * (1 + high * .1f));
        DieFaces.Draw(this, new(-Size / 2, Size), at > .8f ? DieFaces.AtRest : (int)(at / .8f * 9) % DieFaces.AtRest, PaintedSign.LightOf(State));
        DrawSetTransform(Vector2.Zero);
        DrawFocus(new(Vector2.Zero, Size));
    }

    /// <summary>Up, and a little once more.</summary>
    private static float HighAt(float at) => at < .62f ? MathF.Sin(at / .62f * MathF.PI) : at < .88f ? MathF.Sin((at - .62f) / .26f * MathF.PI) * .22f : 0;

    private void Piece(string piece, Rect2 where, float turned, float large, Color light)
    {
        DrawSetTransform(where.GetCenter(), turned, Vector2.One * large);
        DrawTextureRect(Printed.Of("company/" + piece), new(-where.Size / 2, where.Size), false, light);
        DrawSetTransform(Vector2.Zero);
    }

    private static Rect2 On(float x, float y, float wide, float high) => PaintedPage.At(x - Corner.X, y - Corner.Y, wide, high);
}

/// <summary>The painted die: five faces as it tumbles, and the one it comes to rest on.</summary>
internal static class DieFaces
{
    public const int AtRest = 5;

    public static void Draw(CanvasItem on, Rect2 where, int face, Color light)
    {
        Texture2D die = Printed.Of("company/die");
        float side = die.GetHeight();
        on.DrawTextureRectRegion(die, where, new(face * side, 0, side, side), light);
    }
}

/// <summary>A small die for another name or another flag.</summary>
internal sealed partial class SmallDie : Pressable
{
    private const double Long = .52;
    private double _thrown = Long;

    public SmallDie(KitTools kit, Line name, Action does) : base(kit, does) => (Tip, TextureFilter) = (new(name), TextureFilterEnum.LinearWithMipmaps);

    protected override string PressSound => "toggle";

    protected override void Act()
    {
        _thrown = 0;
        SetProcess(true);
        base.Act();
    }

    public override void _Process(double delta)
    {
        _thrown += delta;
        if (_thrown >= Long) SetProcess(false);
        QueueRedraw();
    }

    public override void _Draw()
    {
        float at = (float)Math.Min(1, _thrown / Long);
        DrawSetTransform(Size / 2 - new Vector2(0, MathF.Sin(at * MathF.PI) * Size.Y * .22f), (1 - at) * -Mathf.DegToRad(330));
        DieFaces.Draw(this, new(-Size / 2, Size), at > .8f ? DieFaces.AtRest : (int)(at / .8f * 9) % DieFaces.AtRest, PaintedSign.LightOf(State));
        DrawSetTransform(Vector2.Zero);
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>The dog of the roll page is painted asleep. Once every minute or two it yawns.</summary>
internal sealed partial class YawningDog : Control
{
    private const double Fade = .28;
    private static readonly (double From, int Shows)[] Yawn = [(0, 0), (.9, 1), (3.6, 0), (4.5, 2), (6.2, -1)];
    private readonly PictureBox[] _all;
    private double _at = -Random.Shared.Next(60, 120);

    public YawningDog(KitTools kit)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        _all = [.. Enumerable.Range(1, 3).Select(which => new PictureBox(kit, $"start/yawn-{which}") { Modulate = Colors.Transparent })];
        foreach (PictureBox one in _all) AddChild(one);
        this.LaysOut(() => { foreach (PictureBox one in _all) one.Size = Size; });
    }

    public override void _Process(double delta)
    {
        _at += delta;
        if (_at < 0) return;
        int shows = Yawn.Last(step => step.From <= _at).Shows;
        bool isOver = shows < 0;
        for (int i = 0; i < _all.Length; i++)
        {
            float seen = Mathf.MoveToward(_all[i].Modulate.A, i == shows ? 1 : 0, (float)(delta / Fade));
            _all[i].Modulate = new(1, 1, 1, seen);
            isOver &= seen == 0;
        }
        if (isOver) _at = -Random.Shared.Next(60, 120);
    }
}
