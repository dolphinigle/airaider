using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Session;

namespace Misfits.Game.Screens.Start;

/// <summary>What the title screen leads to.</summary>
internal sealed record TitleWays(Action<FoundSave> Continue, Action New, Action Load, Action Options, Action Quit);

/// <summary>The title screen (picture screens/title): a big board that goes on with the last game, whose card is pinned to it, and four small ones.</summary>
internal sealed partial class TitlePage : PaintedPage
{
    private static readonly Rect2 Board = new(1305, 285, 590, 180);
    // The card is a piece of the painting (assets v6/start/note.json, D-1103 point 4484): it lies over the blank paper there.
    private static readonly Rect2 Card = new(1600, 206, 320, 314), Company = new(1667, 331, 201, 35), Week = new(1671, 457, 173, 37);
    private static readonly Vector2 FlagMiddle = new(1768, 276.5f);
    private static readonly Rect2[] Frames = [new(1648, 371, 72, 82), new(1732, 371, 72, 82), new(1817, 371, 71, 82)];
    private readonly TitleWays _ways;
    private readonly PaintedPlate _goesOn;
    private readonly Control _note = new() { MouseFilter = MouseFilterEnum.Ignore };
    private FoundSave? _last;

    public TitlePage(KitTools kit, TitleWays ways) : base(kit, "title")
    {
        _ways = ways;
        _goesOn = Put(new PaintedPlate(kit, Line.Of("menu/continue"), () => _ways.Continue(_last!), new(75, 35, 245, 110), Colours.OnDark), Board);
        Put(_note, new(Vector2.Zero, Whole));
        Plate(Line.Of("menu/new-company"), ways.New, new(1375, 490, 462, 112), 92);
        Plate(Line.Of("menu/load"), ways.Load, new(1375, 626, 462, 110), 132);
        Plate(Line.Of("menu/options"), ways.Options, new(1375, 758, 462, 114), 126);
        Plate(Line.Of("menu/quit"), ways.Quit, new(1375, 898, 462, 118), 165);
        Show(null);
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

    /// <param name="from">Left of it are its laurels and its picture.</param>
    private void Plate(Line says, Action does, Rect2 at, float from) => Put(new PaintedPlate(Kit, says, does, new(from, 6, at.Size.X - from - 48, at.Size.Y - 12), Colours.Ink, TextSize.Heading), at);

    /// <summary>The flag, the company, three who are in it, and the week on the ribbon.</summary>
    private void Write(AboutSave about)
    {
        const float Flag = 105;
        On(new PictureBox(Kit, "start/note", fills: true), Card);
        if (SaveNote.FlagOf(about.Game) is { } flag) _note.AddChild(new FlagCloth(Kit.Pictures, flag, new(FlagMiddle - new Vector2(Flag, Flag * 2 / 3) / 2, Flag, IsHanging: false, 0)));
        On(new Words(about.Game.Company, TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true, Align = HorizontalAlignment.Center, Ink = Colours.Ink }, Company);
        foreach ((string face, Rect2 frame) in about.Game.Faces.Zip(Frames)) On(new PictureBox(Kit, $"people/{face}/face-1", fills: true) { Material = new ShaderMaterial { Shader = GD.Load<Shader>("res://Screens/Start/title_face.gdshader") } }, frame);
        On(new Words(Kit, Line.Of("saves/week", ("week", Amount.Of(about.Game.Week))), TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true, Align = HorizontalAlignment.Center, Ink = Colours.OnDark }, Week);
    }

    private void On(Control what, Rect2 at)
    {
        (what.Position, what.Size) = (at.Position, at.Size);
        _note.AddChild(what);
    }
}
