using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Misfits.Game.Pictures;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback.Checks;

/// <summary>
/// A check over the heads of all: who tries it with which skill against which, a bar, and what is at stake. Each blow drives a spark along the bar: up to the gold
/// line it is dark iron that glows behind the spark, beyond it fire, and there it is passed (pictures midquest-23 to 25; the accepted moving mock, E-0794).
/// </summary>
internal sealed partial class CheckBand : Control
{
    private const float Left = 237, Top = 166, Wide = 1449, High = 156, Face = 116, BarHigh = 43, CardShare = .8f;
    private static readonly Color Glow = new("#ffc94a"), Spark = new("#fff3c4"), Bad = new("#ff3b2e"), Good = new("#8fe04a"), Passed = new("#fff1b0"), PassedRim = new("#6b2a06"), Failed = new("#ff5a3c"), FailedRim = new("#2a0605");
    private static readonly Rect2 Bar = new(463, 80, 652, BarHigh);
    private static readonly Shader Shader_ = GD.Load<Shader>("res://Playback/Checks/check_bar.gdshader");
    private readonly ShaderMaterial _look = new() { Shader = Shader_ };
    private readonly KitTools _kit;
    private readonly string _chance, _failed;
    private readonly float _line;
    private readonly float _ends;
    private readonly bool _isPassed;
    private readonly CheckBits _bits;
    private readonly IReadOnlyList<Picture> _flames;
    private readonly Layer[] _layers;
    private double _now = -1;

    /// <param name="ends">Where the roll lies, a share of the bar.</param>
    public CheckBand(KitTools kit, GoerView who, CheckStop stop, Line skill, Control stake, float ends, CheckPieces pieces)
    {
        (_kit, _line, _chance, MouseFilter) = (kit, 1 - (float)stop.Chance.Parts / Share.Whole, NoticeCard.Percent(stop.Chance), MouseFilterEnum.Ignore);
        (_ends, _isPassed, _flames) = (ends, stop.IsPassed, pieces.Flames);
        _failed = kit.Book.Say(Line.Of("playback/failed"));
        (Position, Size) = (new(Left, Top), new(Wide, High));
        AddChild(new Ornament(kit, "band") { Size = Size });
        AddChild(new RarityFace(kit, who.Look.Name, who.Star, new(Face, Face)) { Position = new(58, (High - Face) / 2) });
        foreach (float split in new[] { 432f, 1138f }) AddChild(new Ornament(kit, "divider") { Position = new(split, 22), Size = new(8, High - 44) });
        // The rod of iron lies in its frame, which is drawn around it.
        AddChild(new Ornament(kit, "iron") { Position = Rod.Around(Bar).Position, Size = Rod.Around(Bar).Size });
        AddChild(new Words(kit, skill, TextSize.Title, Weight.Heavy) { IsSign = true, Ink = Colours.OnDark, GivesWay = true, Position = new(196, 20), Size = new(228, 54) });
        bool isBetter = stop.Level >= Amount.Of(stop.Against);
        string level = Numbers.Rounded(stop.Level), against = kit.Book.Say(Line.Of("playback/against")), other = $"{stop.Against}";
        float at = 204;
        Write(level, TextSize.Title, isBetter ? Good : Colours.ShortOnDark);
        Write(against, TextSize.Strong, new("#e0c3a4"));
        Write(other, TextSize.Title, Colours.OnDark);
        AddChild(new Words(kit, Line.Of("playback/at-stake"), TextSize.Strong, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(1160, 26), Size = new(126, 42) });
        AddChild(stake);
        stake.Scale = new(CardShare, CardShare);
        stake.Position = new Vector2(1300, (High - stake.Size.Y * CardShare) / 2) - stake.PivotOffset * (1 - CardShare);
        ColorRect rod = new() { Position = Bar.Position, Size = Bar.Size, Material = _look, MouseFilter = MouseFilterEnum.Ignore };
        _look.SetShaderParameter("size", Bar.Size);
        _look.SetShaderParameter("line", _line);
        AddChild(rod);
        _bits = new(CheckShowers.AtTheBar(Bar, _line, ends), pieces.Chips);
        _layers = [new(Cracks, isLight: false), new(Burns, isLight: true), new(TheLine, isLight: false), new(Head, isLight: true), new(Writes, isLight: false)];
        foreach (Node one in new Node[] { _layers[0], _layers[1], _layers[2], _bits, _layers[3], _layers[4] }) AddChild(one);
        Now = 0;

        void Write(string text, TextSize size, Color ink)
        {
            float wide = Words.WidthOf(text, size, Weight.Heavy);
            AddChild(new Words(text, size, Weight.Heavy) { Ink = ink, Position = new(at, 74), Size = new(wide, 58) });
            at += wide + 14;
        }
    }

    /// <summary>Seconds since they stand at the thing (<see cref="CheckBeats"/>).</summary>
    public double Now
    {
        set
        {
            _now = value;
            _look.SetShaderParameter("roll", Roll);
            _look.SetShaderParameter("heat", HasFailed ? MathF.Exp(-(float)(value - CheckBeats.Last) * 3) : 1);
            _look.SetShaderParameter("flare", Math.Min(1, CheckBeats.Felt(value, 5)));
            _bits.Now = value;
            Position = new(Left, Top + Jumps());
            foreach (Layer layer in _layers) layer.QueueRedraw();
        }
    }

    /// <summary>How far the roll has come: a share of the whole bar.</summary>
    public float Roll => CheckBeats.Spark(_now, _line, _ends);

    private bool IsDecided => _now > CheckBeats.Last + CheckBeats.Says;
    private bool HasFailed => IsDecided && !_isPassed;
    private bool IsBurning => _now > CheckBeats.Hits[0] && !HasFailed;
    private float X(float share) => Bar.Position.X + Bar.Size.X * share;
    private float Middle => Bar.GetCenter().Y;

    /// <summary>It slams in from above, jumps at each blow, and is gone upwards.</summary>
    private float Jumps()
    {
        float since = (float)(_now - CheckBeats.Fallen), lands = since > 0 ? MathF.Exp(-since * 14) * MathF.Sin(since * 60) * 10 : 0, jolt = 0;
        foreach (double hit in CheckBeats.Hits) if (_now - hit is > 0 and var age) jolt += MathF.Exp(-(float)age * 15) * MathF.Sin((float)age * 75) * (hit == CheckBeats.Last ? 15 : 8);
        return (1 - Curves.Leaves(CheckBeats.Share(_now, CheckBeats.Falls, CheckBeats.Fallen - CheckBeats.Falls))) * -(Top + High + 20) + lands + jolt - Curves.Leaves(CheckBeats.Share(_now, CheckBeats.Leaves, CheckBeats.Lifts)) * (Top + High + 20);
    }

    /// <summary>The iron breaks where the heat died.</summary>
    private void Cracks(CanvasItem on)
    {
        if (!HasFailed) return;
        float grows = Curves.Lands(CheckBeats.Share(_now, CheckBeats.Last + CheckBeats.Says, .12));
        Vector2 from = new(X(_ends), Middle);
        on.DrawCircle(from, 10, Bad, antialiased: true);
        for (int crack = 0; crack < 9; crack++)
        {
            float angle = crack * .7f + .2f, far = (46 + crack * 29 % 58) * grows;
            Vector2 bend = from + new Vector2(MathF.Cos(angle) * far * .6f, MathF.Sin(angle) * 9), end = bend + new Vector2(MathF.Cos(angle + .5f) * far * .7f, MathF.Sin(angle + .5f) * 9);
            on.DrawPolyline([from, bend, end], Colours.Ink, 3.5f, antialiased: true);
        }
    }

    /// <summary>Painted tongues, only where the spark has passed the line, higher at each blow. By code alone it read as a glow, not as fire.</summary>
    private void Burns(CanvasItem on)
    {
        bool isWon = IsDecided && _isPassed;
        float near = _now > CheckBeats.Hits[1] && _now < CheckBeats.Last ? .5f + .5f * MathF.Sin((float)_now * 26) : isWon ? 1 : .2f;
        Light.Put(on, Light.Warm, new(X(_line), Middle), 71, near * .7f);
        if (!IsBurning) return;
        float blow = CheckBeats.Felt(_now, 5), roll = Roll;
        if (roll > _line)
        {
            Tongues(on, X(_line), X(roll), Bar.Position.Y + 14, 76 + 53 * blow, .85f, 0);
            Tongues(on, X(_line), X(roll), Bar.End.Y - 2, 67 + 23 * blow, .8f, 5);
        }
        else Tongues(on, X(Math.Max(0, roll - .1f)), X(roll), Bar.Position.Y + Bar.Size.Y * .7f, 53, .7f, 2);
    }

    /// <summary>Each changes its drawing ten times a second at a moment of its own, and breathes.</summary>
    private void Tongues(CanvasItem on, float from, float to, float foot, float high, float clear, float other)
    {
        if (to - from < 7) return;
        float now = (float)_now;
        int many = (int)MathF.Ceiling((to - from) / 30);
        for (int tongue = 0; tongue < many; tongue++)
        {
            float x = from + (tongue + .5f) * (to - from) / many, along = Math.Clamp((x - from) / (to - from), 0, 1), edge = Math.Min(1, (x - from + 20) / 69);
            int drawing = ((int)MathF.Floor(now * 10 + tongue * 3.7f + other) * 5 + tongue * 3) % _flames.Count;
            if (_flames[drawing] is not { Texture: { } open } picture) continue;
            float tall = high * edge * (.72f + .5f * along * along) * (.78f + .3f * MathF.Sin(now * 11 + tongue * 2.4f + other)), wide = Math.Min(76, tall * picture.Size.X / picture.Size.Y * 1.15f);
            on.DrawSetTransformMatrix(new(new((tongue + drawing) % 2 == 0 ? -1 : 1, 0), new(.12f * MathF.Sin(now * 7 + tongue), 1), new(x, foot)));
            on.DrawTextureRect(open, new(-wide / 2, -tall, wide, tall), false, new(1, 1, 1, clear));
        }
        on.DrawSetTransformMatrix(Transform2D.Identity);
    }

    /// <summary>What there is to beat.</summary>
    private void TheLine(CanvasItem on)
    {
        float line = X(_line);
        on.DrawLine(new(line, Bar.Position.Y - 18), new(line, Bar.End.Y + 18), Colours.Ink, 13);
        on.DrawLine(new(line, Bar.Position.Y - 15), new(line, Bar.End.Y + 15), IsDecided && _isPassed ? Passed : Glow, 7);
    }

    /// <summary>The spark itself, larger at each blow.</summary>
    private void Head(CanvasItem on)
    {
        if (_now <= CheckBeats.Hits[0] || _now > CheckBeats.Last + (_isPassed ? .75 : .2)) return;
        float now = (float)_now, large = 1.15f * (1 + 1.5f * CheckBeats.Felt(_now, 9) + .15f * MathF.Sin(now * 70));
        Vector2 at = new(X(Roll), Middle);
        Light.Put(on, Light.Warm, at, 64 * large, .9f);
        Light.Put(on, Light.White, at, 27 * large);
        for (int ray = 0; ray < 6; ray++)
        {
            Vector2 way = Vector2.FromAngle(ray * MathF.PI / 3 + now * 5);
            on.DrawLine(at + way * 10, at + way * (24 + 10 * MathF.Sin(now * 60 + ray * 2)) * large, Spark with { A = .9f }, 3, antialiased: true);
        }
    }

    /// <summary>The chance over the part that is passed, and then what has come of it, slammed onto the bar.</summary>
    private void Writes(CanvasItem on)
    {
        if (!IsDecided)
        {
            Write(new(X(Math.Clamp((_line + 1) / 2, .2f, .85f)), Bar.Position.Y - 22), _chance, (int)TextSize.Title, Glow, Colours.Ink, 12);
            return;
        }
        double lands = CheckBeats.Last + CheckBeats.Says;
        float comes = CheckBeats.Share(_now, lands, .15), since = Math.Max(0, (float)(_now - lands - .15)), large = Mathf.Lerp(3.2f, 1, Curves.Leaves(comes)) * (1 + .05f * MathF.Exp(-since * 9) * MathF.Sin(since * 60));
        on.DrawSetTransform(new(X(.5f), Middle), -.06f, new(large, large));
        Write(new(0, 27), _isPassed ? _kit.Book.Say(Line.Of("playback/passed")) : _failed, 76, _isPassed ? Passed : Failed, _isPassed ? PassedRim : FailedRim, 26, Math.Min(1, comes * 2), isSlanted: true);
        on.DrawSetTransform(Vector2.Zero);

        void Write(Vector2 at, string says, int size, Color ink, Color rim, int thick, float clear = 1, bool isSlanted = false)
        {
            Font font = Type.Of(Weight.Heavy, isSlanted);
            Vector2 from = at - new Vector2(font.GetStringSize(says, fontSize: size).X / 2, 0);
            on.DrawStringOutline(font, from, says, fontSize: size, size: thick, modulate: rim with { A = clear });
            on.DrawString(font, from, says, fontSize: size, modulate: ink with { A = clear });
        }
    }
}
