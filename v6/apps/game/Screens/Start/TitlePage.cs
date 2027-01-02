using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Session;

namespace Misfits.Game.Screens.Start;

/// <summary>What the title screen leads to.</summary>
internal sealed record TitleWays(Action<FoundSave> Continue, Action New, Action Load, Action Options, Action Quit);

/// <summary>
/// The title screen in layers (D-1103 points 4523, 4588): first the painting alone, then the sign with the name drops in from above, then the boards come from the right, and last their
/// words and the card of the last game. A click or a key skips to the end; whoever comes back from a game finds it finished.
/// </summary>
internal sealed partial class TitlePage : PaintedPage
{
    private static readonly Rect2 Goes = At(1126, 262, 300, 140);
    // The card is a piece of its own over the blank paper of the boards (assets v6/start/note.json, D-1103 point 4484).
    private static readonly Rect2 Card = new(1600, 206, 320, 314), Company = new(1667, 331, 201, 35), Week = new(1671, 457, 173, 37);
    private static readonly Vector2 FlagMiddle = new(1768, 276.5f);
    private static readonly Rect2[] Frames = [new(1648, 371, 72, 82), new(1732, 371, 72, 82), new(1817, 371, 71, 82)];
    private readonly TitleWays _ways;
    private readonly PaintedPlate _goesOn;
    private readonly TitleLayer _sign, _boards;
    private readonly Control _comes = new() { Size = Whole, MouseFilter = MouseFilterEnum.Ignore }, _says = new() { Size = Whole, MouseFilter = MouseFilterEnum.Ignore };
    private readonly Control _note = new() { Size = Whole, MouseFilter = MouseFilterEnum.Ignore };
    private FoundSave? _last;
    private double _at;

    public TitlePage(KitTools kit, TitleWays ways) : base(kit, "title-bare")
    {
        _ways = ways;
        Rect2 sign = At(272, 6, 735, 268), boards = At(1070, 1, 602, 940);
        _sign = Put(new TitleLayer(kit, "start/title-sign"), sign);
        Put(_comes).AddChild(_boards = new(kit, "start/title-board") { Position = boards.Position, Size = boards.Size });
        _comes.AddChild(_says);
        _goesOn = On(_says, new PaintedPlate(kit, Line.Of("menu/continue"), () => _ways.Continue(_last!), new(92, 20, 240, 120), Colours.OnDark), Goes);
        _says.AddChild(_note);
        Plate(Line.Of("menu/new-company"), ways.New, top: 418, from: 142);
        Plate(Line.Of("menu/load"), ways.Load, top: 537, from: 176);
        Plate(Line.Of("menu/options"), ways.Options, top: 655, from: 176);
        Plate(Line.Of("menu/quit"), ways.Quit, top: 777, from: 206);
        Show(null);
        Place();
    }

    /// <summary>What the keys stand on first.</summary>
    public Control First => _last is null ? this : _goesOn;

    /// <param name="last">The game played last. None: there is none that opens.</param>
    public void Show(FoundSave? last)
    {
        _last = last;
        _goesOn.WhyNot = last is null ? [Line.Of("saves/none")] : [];
        foreach (Node old in _note.GetChildren()) old.QueueFree();
        if (last?.About is { } about) Write(about);
    }

    public override void _Process(double delta)
    {
        // It begins with everything there, so that nothing pops in late.
        if (!IsVisibleInTree() || !_sign.IsThere || !_boards.IsThere) return;
        _at += delta;
        Place();
    }

    public override void _Input(InputEvent happened)
    {
        if (!IsVisibleInTree() || _at >= TitleMoves.Long || happened is not (InputEventMouseButton { Pressed: true } or InputEventKey { Pressed: true })) return;
        GetViewport().SetInputAsHandled();
        Finish();
    }

    /// <summary>Everything stands in its place.</summary>
    internal void Finish()
    {
        _at = TitleMoves.Long;
        Place();
    }

    private void Place()
    {
        const float Fade = .3f;
        float drop = TitleMoves.Fallen(_at), come = TitleMoves.Come(_at);
        _sign.Position = new(_sign.Position.X, At(0, 6, 0, 0).Position.Y - (1 - drop) * (_sign.Size.Y + 20));
        _comes.Position = new((1 - come) * (Whole.X - _boards.Position.X + 40), 0);
        _says.Modulate = new(1, 1, 1, (float)Math.Clamp((_at - TitleMoves.Long) / Fade + 1, 0, 1));
        SetProcess(_at < TitleMoves.Long);
    }

    /// <param name="top">Of the board, as it is measured in the painting.</param>
    /// <param name="from">Left of it are its laurels and its picture.</param>
    private void Plate(Line says, Action does, float top, float from)
    {
        const float Laurel = 66;
        Rect2 at = At(1172, top, 455, 118);
        On(_says, new PaintedPlate(Kit, says, does, new(from, 6, at.Size.X - from - Laurel, at.Size.Y - 12), Colours.Ink, TextSize.Title), at);
    }

    /// <summary>The flag, the company, three who are in it, and the week on the ribbon.</summary>
    private void Write(AboutSave about)
    {
        const float Flag = 105;
        On(_note, new PictureBox(Kit, "start/note"), Card);
        if (SaveNote.FlagOf(about.Game) is { } flag) _note.AddChild(new FlagCloth(Kit.Pictures, flag, new(FlagMiddle - new Vector2(Flag, Flag * 2 / 3) / 2, Flag, IsHanging: false, 0)));
        On(_note, new Words(about.Game.Company, TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true, Align = HorizontalAlignment.Center, Ink = Colours.Ink }, Company);
        foreach ((string face, Rect2 frame) in about.Game.Faces.Zip(Frames)) On(_note, new PictureBox(Kit, $"people/{face}/face-1", fills: true) { Material = new ShaderMaterial { Shader = GD.Load<Shader>("res://Screens/Start/title_face.gdshader") } }, frame);
        On(_note, new Words(Kit, Line.Of("saves/week", ("week", Amount.Of(about.Game.Week))), TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true, Align = HorizontalAlignment.Center, Ink = Colours.OnDark }, Week);
    }

    private static T On<T>(Control on, T what, Rect2 at) where T : Control
    {
        (what.Position, what.Size) = (at.Position, at.Size);
        on.AddChild(what);
        return what;
    }

    private sealed partial class TitleLayer(KitTools kit, string key) : PictureBox(kit, key)
    {
        public bool IsThere => Shown?.Texture is not null;
    }
}

/// <summary>When which layer of the title moves, in seconds. *Claude's* numbers.</summary>
internal static class TitleMoves
{
    private const double Alone = .5, Falls = .55, Waits = .15, Comes = .5, Words = .3;
    public const double Long = Alone + Falls + Waits + Comes + Words;

    /// <summary>The sign, from 0 above the page to 1 in its place: it falls faster and faster, and springs back a little twice.</summary>
    public static float Fallen(double at) => Springing(Math.Clamp((at - Alone) / Falls, 0, 1));

    /// <summary>The boards, from 0 beside the page to 1: they slow down as they come.</summary>
    public static float Come(double at)
    {
        double left = 1 - Math.Clamp((at - Alone - Falls - Waits) / Comes, 0, 1);
        return (float)(1 - left * left * left);
    }

    private static float Springing(double at) => at switch
    {
        < .55 => (float)(at * at / (.55 * .55)),
        < .85 => (float)(1 - .06 * (1 - Math.Pow((at - .7) / .15, 2))),
        _ => (float)(1 - .012 * (1 - Math.Pow((at - .925) / .075, 2))),
    };
}
