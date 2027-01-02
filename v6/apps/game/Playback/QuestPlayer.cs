using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Pictures;
using Misfits.Game.Sound;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>What is heard while a quest is watched.</summary>
/// <param name="Fort">It is quiet meanwhile. None: there is none.</param>
internal sealed record PlaySounds(SoundPlayer Player, MusicPlayer Music, Heard Heard, FortSounds? Fort);

/// <summary>
/// The week's quest as it is watched: they leave, go from room to room, and come home. Everything has happened by then; this only shows it, so it can be
/// skipped, closed or watched again and the game is the same. It is opened as a page, and <c>over</c> is called once, when the player goes on from the end.
/// </summary>
/// <param name="skillName">What a skill is called.</param>
internal sealed partial class QuestPlayer(PlayTools tools, Func<Key<Skill>, Line> skillName, Pace pace, PlaySounds? sounds, Action over) : Control
{
    /// <summary>So long a scene waits for its pictures before it begins without them.</summary>
    private const double LongestWait = 3;

    /// <summary>The chapter it begins with, from 0.</summary>
    public int First { get; init; }

    private readonly Seq<Chapter> _chapters = Course.Of(tools.Show);
    private readonly PlaceSounds? _around = sounds is null ? null : new(sounds.Player);
    private PlayHead _head = null!;
    private SquadStrip _strip = null!;
    private PlayTools _tools = null!;
    private Scene? _scene;
    private Ahead? _ahead;
    private int _at = -1;
    private double _waited;
    private bool _isOver;

    public override void _Ready()
    {
        (ClipContents, MouseFilter, FocusMode) = (true, MouseFilterEnum.Stop, FocusModeEnum.All);
        AddChild(new ColorRect { Color = Colors.Black, MouseFilter = MouseFilterEnum.Ignore, AnchorRight = 1, AnchorBottom = 1 });
        AddChild(_head = new(tools.Kit, tools.Show, pace, () => _scene?.SkipFight(), SkipQuest, tools.Log.Turn));
        AddChild(_strip = new(tools.Kit, tools.Show, tools.Tally, () => _scene?.Time.EndStep()));
        AddChild(tools.Log);
        _head.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        Resized += Fit;
        if (sounds is not null)
        {
            sounds.Fort?.IsQuiet = true;
            sounds.Music.Changed += Music;
            Music();
        }
        GrabFocus(true);
        Go(First);
    }

    public override void _ExitTree()
    {
        _around?.End();
        if (sounds is not null)
        {
            sounds.Music.Changed -= Music;
            sounds.Fort?.IsQuiet = false;
        }
        _ahead?.Dispose();
    }

    public override void _Process(double delta)
    {
        if (_scene is not { } scene) return;
        if (!tools.Kit.Pictures.IsComplete && _waited < LongestWait)
        {
            _waited += delta;
            return;
        }
        _waited = LongestWait;
        scene.IsPaused = pace.IsPaused;
        if (!pace.IsPaused) _around?.Pass(delta);
        scene.Pass(pace.Of(delta, scene.Time, scene.Rate));
        if (_strip.Visible) tools.Tally.Ask();
        if (tools.Tally.IsComplete) _head.HasButtons = false;
        _head.IsFighting = scene.IsFighting;
        if (scene.IsOver) Go(_at + 1);
    }

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is InputEventMouseButton { ButtonIndex: MouseButton.Right, Pressed: true } button)
        {
            AcceptEvent();
            Meets(button);
            return;
        }
        if (happened is not (InputEventMouseButton { ButtonIndex: MouseButton.Left, Pressed: true } or InputEventKey { Pressed: true, Echo: false, Keycode: Key.Space or Key.Enter })) return;
        AcceptEvent();
        if (!pace.IsPaused) _scene?.Time.EndStep();
    }

    /// <summary>Whoever it is, one of the squad on the stage or on their card, or an enemy: their page opens (D-1103 point 4369).</summary>
    private void Meets(InputEventMouseButton button)
    {
        if (_scene is not { } scene) return;
        Vector2 place = (button.Position - scene.Position) / scene.Scale;
        if ((_strip.GoerAt(button.GlobalPosition) ?? scene.GoerAt(place)) is { } goer) Meets(goer);
        else if (scene.EnemyAt(place) is { } enemy) Meets(enemy);
    }

    internal void Meets(EnemyPageView enemy) => WaitFor(tools.Kit.AsksFoe(enemy));
    internal void Meets(Id<Unit> goer) => WaitFor(tools.Kit.Meets(goer));

    /// <summary>The page lies over the quest, and the quest waits until it is closed.</summary>
    private void WaitFor(Control? page)
    {
        if (page is null || pace.IsPaused) return;
        _head.PauseOrGoOn();
        page.TreeExited += () => { if (IsInstanceValid(this) && IsInsideTree() && pace.IsPaused) _head.PauseOrGoOn(); };
    }

    /// <summary>It goes on to that part, from 0.</summary>
    internal event Action<int>? Goes;

    /// <summary>The part that is being watched, from 0.</summary>
    internal int At => _at;
    internal int Parts => _chapters.Count;

    /// <summary>Escape: it stands still, or goes on. At home nothing stands still any more: it ends what there is to read, and then the watching.</summary>
    public void Escape()
    {
        if (_scene is not HomeScene home) _head.PauseOrGoOn();
        else if (home.IsShown) Over();
        else home.Time.EndStep();
    }

    /// <summary>To the homecoming.</summary>
    public void SkipQuest()
    {
        if (_at < _chapters.Count - 1) Go(_chapters.Count - 1);
    }

    private void Go(int chapter)
    {
        _scene?.QueueFree();
        (_at, _waited, pace.IsPaused) = (chapter, 0, false);
        Goes?.Invoke(chapter);
        _head.Lights();
        _tools = tools with { Sharpness = Scaling() * GetViewport().GetStretchTransform().Scale.X };
        if (_chapters[chapter] is Chapter.At at) tools.Tally.Begins(at.Stop.Number);
        AddChild(_scene = Made(_chapters[chapter]));
        // The treasure lies in the room of the last foes: one comes to it without going anywhere.
        _scene.Comes += stop =>
        {
            tools.Tally.Begins(stop);
            _head.Goes(stop);
        };
        // Under what lies over every scene, whatever else hangs here.
        MoveChild(_scene, _head.GetIndex());
        // At home they are not on the way any more: then the page belongs to the scene alone.
        _head.Goes(_chapters[chapter] is Chapter.At { Stop.Number: var stop } ? stop : null);
        _strip.Visible = _chapters[chapter] is Chapter.At;
        if (!_strip.Visible) tools.Log.Visible = false;
        _head.IsFighting = false;
        _head.HasButtons = _chapters[chapter] is not Chapter.Home;
        Around(_chapters[chapter]);
        Fit();
        Ahead? used = _ahead;
        _ahead = chapter + 1 < _chapters.Count ? Fetched(_chapters[chapter + 1]) : null;
        used?.Dispose();
    }

    private Scene Made(Chapter chapter) => chapter switch
    {
        Chapter.At { Stop: FightStop fight } => new FightScene(_tools, fight, () => sounds?.Music.Victory(tools.Show.Kind, tools.Fort.Season.Name)),
        Chapter.At { Stop: CheckStop check } => new CheckScene(_tools, check, skillName(check.Skill)),
        _ => new HomeScene(_tools, skillName, Over),
    };

    private void Over()
    {
        if (_isOver) return;
        _isOver = true;
        over();
    }

    /// <summary>What is heard of the place, and its music from the first room on.</summary>
    private void Around(Chapter chapter)
    {
        if (sounds is null) return;
        if (chapter is Chapter.At { Stop: var stop })
        {
            _around!.Go(stop.Where.Heard, stop.Where.Building is null ? tools.Show.Quest.Weather.Name : null, stop.Where.Cover);
            if (stop.Number > 0) return;
            if (tools.Show.IsAtHome) sounds.Music.InRaid(tools.Show.Against.Name);
            else sounds.Music.OnQuest(tools.Show.Picture);
        }
        else _around!.Go(sounds.Heard.OfLand(tools.Fort.Land, tools.Fort.Season.Name), weather: null, Cover.Outdoors);
    }

    /// <summary>The pictures of the next scene are opened while this one plays, and its tables read beside the game.</summary>
    private Ahead Fetched(Chapter next)
    {
        string[] sheets = [.. Course.SheetsOf(next)];
        Tables tables = tools.Kit.Tables;
        Task.Run(() =>
        {
            Shadow.Edges(tables);
            foreach (string sheet in sheets) Sheet.Of(tables, sheet);
        });
        return tools.Kit.Pictures.Fetch(Course.PicturesOf(next, tools), _tools.Sharpness);
    }

    private void Music() => _head.Plays(sounds!.Music.Named);

    private float Scaling() => Math.Max(Size.X / BattleStage.Wide, Size.Y / BattleStage.High);

    /// <summary>The stage covers the whole page, whatever its shape.</summary>
    private void Fit()
    {
        (_strip.Position, _strip.Size) = (new(0, Size.Y - SquadStrip.High), new(Size.X, SquadStrip.High));
        tools.Log.Position = new(Size.X - tools.Log.Size.X - 24, 110);
        if (_scene is not { } scene) return;
        float scale = Scaling();
        (scene.Scale, scene.Position) = (new(scale, scale), new((Size.X - BattleStage.Wide * scale) / 2, Size.Y - BattleStage.High * scale));
    }
}
