using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Sound;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>What lies over the top of every scene: what lies on the quest, its name and its way, and how it is played (picture midquest-1; its measures: v6-midquest-measures.md).</summary>
internal sealed partial class PlayHead : Control
{
    private const float Edge = 22, Middle = 49, PieceDown = 124, PieceAlone = 48, TitleDown = 38, PlaceDown = 66, RailDown = 68;
    private const int Outline = 9;
    private readonly string _title, _place;
    private readonly Pace _pace;
    private readonly Recording _none = new("", "", "", 0, "", "", "", "");
    private readonly Control _buttons = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Dictionary<int, PaceButton> _speeds = [];
    private readonly PaceButton _auto, _pause, _battle;
    private readonly QuestSigns _signs;
    private readonly RouteRail _rail;
    private Recording? _piece;

    public PlayHead(KitTools kit, QuestShow show, Pace pace, Action skipBattle, Action skipQuest, Action showsLog)
    {
        (_pace, _title, _place, MouseFilter) = (pace, kit.Book.Say(show.Called), kit.Book.Say(show.Place), MouseFilterEnum.Ignore);
        AddChild(_signs = new(kit, show) { Position = new(Edge, Middle - 36) });
        AddChild(_rail = new(kit, show));
        // From the right edge, as on the picture; the battle's own button stands before the quest's.
        Add(_battle = new(kit, PaceSign.SkipBattle, Line.Of("playback/skip-battle"), skipBattle), 222);
        float[] speeds = [608, 542, 476];
        foreach ((int number, int speed) in Pace.Speeds.Index())
            Add(_speeds[speed] = new(kit, PaceSign.Word, new Line("playback/speed", [new("times", Amount.Of(speed))]), () => Set(() => pace.Speed = speed)), speeds[number]);
        Add(_auto = new(kit, PaceSign.Auto, Line.Of("playback/auto"), () => Set(() => pace.IsAuto = !pace.IsAuto)), 376);
        Add(_pause = new(kit, PaceSign.Pause, Line.Of("playback/pause"), () => Set(() => pace.IsPaused = !pace.IsPaused)), 294);
        Add(new(kit, PaceSign.Log, Line.Of("playback/log"), showsLog), 57);
        Add(new(kit, PaceSign.SkipQuest, Line.Of("playback/skip-quest"), skipQuest), 152);
        foreach (float at in new[] { 662f, 110f }) _buttons.AddChild(new Ornament(kit, "divider") { Position = new(-at, 12), Size = new(8, 74) });
        AddChild(_buttons);
        Resized += Place;
        Lights();

        void Add(PaceButton button, float fromRight)
        {
            button.Position = new(-fromRight - button.Size.X / 2, Middle - button.Size.Y / 2);
            _buttons.AddChild(button);
        }
    }

    /// <summary>There is something to skip and to hurry.</summary>
    public bool HasButtons { set => _buttons.Visible = value; }
    /// <summary>Only then there is a battle to skip. No other button moves for it.</summary>
    public bool IsFighting { set => (_battle.Modulate, _battle.MouseFilter) = value ? (Colors.White, MouseFilterEnum.Stop) : (new(1, 1, 1, .3f), MouseFilterEnum.Ignore); }

    /// <param name="stop">From 0. None: they are not on the way.</param>
    public void Goes(int? stop)
    {
        (_rail.Visible, _signs.Visible) = (stop is not null, stop is not null);
        if (stop is { } at) _rail.Goes(at);
        QueueRedraw();
    }

    public void Plays(Recording? piece)
    {
        _piece = piece ?? _none;
        QueueRedraw();
    }

    public void PauseOrGoOn() => Set(() => _pace.IsPaused = !_pace.IsPaused);

    public override void _Draw()
    {
        // So that the writing is read on any sky.
        DrawTextureRect(Shade, new(0, 0, Size.X, 210), false);
        Write(_title, Weight.Heavy, TextSize.Title, TitleDown, Colours.OnDark, HorizontalAlignment.Center, isSign: true);
        if (_title != _place) Write(_place, Weight.Bold, TextSize.Strong, PlaceDown, Colours.Gilt, HorizontalAlignment.Center);
        // Under the signs, or in their place: at home the cards of what was learned begin right below.
        if (_piece is { Title: not "" } piece) Write($"♪ {piece.Title}  {piece.Artist}", Weight.Bold, TextSize.Small, _signs.Visible ? PieceDown : PieceAlone, Colours.OnDark, HorizontalAlignment.Left);
    }

    private static readonly GradientTexture2D Shade = new() { Width = 8, Height = 128, FillFrom = Vector2.Zero, FillTo = new(0, 1), Gradient = new() { Colors = [new(.05f, .03f, .08f, .62f), new(.05f, .03f, .08f, 0)], Offsets = [0, 1] } };

    private void Write(string text, Weight weight, TextSize size, float down, Color ink, HorizontalAlignment align, bool isSign = false)
    {
        Font font = isSign ? Type.Sign(weight) : Type.Of(weight);
        // Between the signs and the buttons; a long name of a quest gets smaller.
        float room = align == HorizontalAlignment.Center ? Size.X - 2 * 670 : Size.X / 3, left = align == HorizontalAlignment.Center ? 670 : Edge;
        int tall = (int)size;
        while (tall > (int)TextSize.Small && font.GetStringSize(text, fontSize: tall).X > room) tall--;
        DrawStringOutline(font, new(left, down), text, align, room, tall, Outline, Colours.Ink);
        DrawString(font, new(left, down), text, align, room, tall, ink);
    }

    private void Set(Action choice)
    {
        choice();
        Lights();
    }

    /// <summary>The buttons show how it is played now.</summary>
    public void Lights()
    {
        foreach ((int speed, PaceButton button) in _speeds) button.IsLit = _pace.Speed == speed;
        (_auto.IsLit, _pause.IsLit) = (_pace.IsAuto, _pace.IsPaused);
    }

    private void Place()
    {
        _buttons.Position = new(Size.X, 0);
        _rail.Position = new((Size.X - 570) / 2 - 20, RailDown);
    }
}
