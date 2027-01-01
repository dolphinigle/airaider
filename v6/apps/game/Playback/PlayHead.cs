using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Sound;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>What lies over every scene: the quest's name and how far they are, the music's name, and how it is played. Nothing of it hides anybody.</summary>
internal sealed partial class PlayHead : Control
{
    private const float Edge = 20, Apart = 8, BetweenGroups = 20;
    private const int Outline = 8;
    private readonly string _title, _place;
    private readonly KitTools _kit;
    private readonly Pace _pace;
    private readonly Recording _none = new("", "", "", 0, "", "", "", "");
    private readonly HBoxContainer _buttons = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Dictionary<int, PaceButton> _speeds = [];
    private readonly PaceButton _auto, _pause, _battle;
    private Recording? _piece;
    private string _far = "";

    public PlayHead(KitTools kit, QuestShow show, Pace pace, Action skipBattle, Action skipQuest)
    {
        (_kit, _pace, _title, _place, MouseFilter) = (kit, pace, kit.Book.Say(show.Called), kit.Book.Say(show.Place), MouseFilterEnum.Ignore);
        _buttons.AddThemeConstantOverride("separation", (int)Apart);
        // At the free end of the row, as it is only there in a battle.
        Add(_battle = new(kit, Line.Of("playback/skip-battle"), skipBattle));
        foreach (int speed in Pace.Speeds) Add(_speeds[speed] = new(kit, new Line("playback/speed", [new("times", Amount.Of(speed))]), () => Set(() => pace.Speed = speed)));
        Add(_auto = new(kit, Line.Of("playback/auto"), () => Set(() => pace.IsAuto = !pace.IsAuto)));
        Add(_pause = new(kit, Line.Of("playback/pause"), () => Set(() => pace.IsPaused = !pace.IsPaused)));
        _buttons.AddChild(new Control { CustomMinimumSize = new(BetweenGroups, 0), MouseFilter = MouseFilterEnum.Ignore });
        Add(new(kit, Line.Of("playback/skip-quest"), skipQuest));
        AddChild(_buttons);
        Resized += Place;
        _buttons.Resized += Place;
        Lights();

        void Add(PaceButton button) => _buttons.AddChild(button);
    }

    /// <summary>There is something to skip and to hurry.</summary>
    public bool HasButtons { set => _buttons.Visible = value; }
    /// <summary>Only then there is a battle to skip. No other button moves for it.</summary>
    public bool IsFighting { set => (_battle.Modulate, _battle.MouseFilter) = value ? (Colors.White, MouseFilterEnum.Stop) : (Colors.Transparent, MouseFilterEnum.Ignore); }

    /// <param name="stop">From 1. None: they are not on the way.</param>
    public void Goes(int? stop, int of)
    {
        _far = stop is { } at ? _kit.Book.Say(new Line("playback/far", [new("stop", Amount.Of(at)), new("of", Amount.Of(of))])) : "";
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
        Write(_title, Weight.Heavy, TextSize.Title, 50, Colours.Card, HorizontalAlignment.Center);
        string below = (_title == _place, _far) switch { (true, var far) => far, (_, "") => _place, _ => $"{_place} · {_far}" };
        Write(below, Weight.Bold, TextSize.Plain, 80, Colours.Gilt, HorizontalAlignment.Center);
        if (_piece is not { Title: not "" } piece) return;
        Write($"♪ {piece.Title}", Weight.Bold, TextSize.Plain, 36, Colours.Card, HorizontalAlignment.Left);
        Write(piece.Artist, Weight.Plain, TextSize.Small, 60, Colours.Card, HorizontalAlignment.Left);
    }

    private void Write(string text, Weight weight, TextSize size, float down, Color ink, HorizontalAlignment align)
    {
        Font font = Type.Of(weight);
        DrawStringOutline(font, new(Edge, down), text, align, Size.X - 2 * Edge, (int)size, Outline, Colours.Ink);
        DrawString(font, new(Edge, down), text, align, Size.X - 2 * Edge, (int)size, ink);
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

    private void Place() => _buttons.Position = new(Size.X - _buttons.Size.X - Edge, Edge);
}
