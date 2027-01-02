using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Session;

namespace Misfits.Game.Screens.Start;

/// <summary>What the title screen leads to.</summary>
internal sealed record TitleWays(Action<FoundSave> Continue, Action New, Action Load, Action Options, Action Quit);

/// <summary>The title screen (picture screens/title): a big board that goes on with the last game, whose note is pinned to it, and four small ones.</summary>
internal sealed partial class TitlePage : PaintedPage
{
    private static readonly Rect2 Paper = new(1652, 262, 230, 196), Board = new(1305, 285, 590, 180);
    private readonly TitleWays _ways;
    private readonly PaintedPlate _goesOn;
    private readonly Control _note = new() { MouseFilter = MouseFilterEnum.Ignore };
    private FoundSave? _last;

    public TitlePage(KitTools kit, TitleWays ways) : base(kit, "title")
    {
        _ways = ways;
        _goesOn = Put(new PaintedPlate(kit, Line.Of("menu/continue"), () => _ways.Continue(_last!), new(75, 35, 245, 110), Colours.OnDark), Board);
        Put(_note, Paper);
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

    /// <summary>The flag, the company, the week and three who are in it.</summary>
    private void Write(AboutSave about)
    {
        const float Flag = 84, Face = 68;
        if (SaveNote.FlagOf(about.Game) is { } flag) _note.AddChild(new FlagCloth(Kit.Pictures, flag, new(new(0, 24), Flag, IsHanging: false, 0)));
        On(new Words(about.Game.Company, TextSize.Strong, Weight.Heavy) { GivesWay = true, Align = HorizontalAlignment.Center }, new(Flag + 10, 14, Paper.Size.X - Flag - 10, 60));
        On(new Words(Kit, Line.Of("saves/week", ("week", Amount.Of(about.Game.Week))), TextSize.Plain, Weight.Bold) { Align = HorizontalAlignment.Center }, new(Flag + 10, 76, Paper.Size.X - Flag - 10, 30));
        for (int i = 0; i < about.Game.Faces.Count; i++)
            On(new PictureBox(Kit, $"people/{about.Game.Faces[i]}/face-1", fills: true), new(i * (Face + 9) + 4, 118, Face, Face));
    }

    private void On(Control what, Rect2 at)
    {
        (what.Position, what.Size) = (at.Position, at.Size);
        _note.AddChild(what);
    }
}
