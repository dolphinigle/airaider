using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Trade;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>Who asks for a side quest, as it is written: each is looked up once.</summary>
internal sealed class Askers
{
    private readonly QuestWords _words = new(ContentHere.Folder, "en");
    private readonly Dictionary<Id<SideQuest>, string?> _known = [];

    public string? Of(Reading game, Id<SideQuest> id)
    {
        if (!_known.TryGetValue(id, out string? asker) && game.SideQuest(id) is { } quest) _known[id] = asker = _words.AskerOf(game, quest);
        return asker;
    }
}

/// <summary>The side quests' notes, as many across as there is room for. Nothing at all where there are none: the board stays bare (D-1103 point 3718).</summary>
internal sealed partial class SideNotes : Control
{
    private const float Above = 12, Gap = 20;
    private readonly KitTools _kit;
    private readonly Askers _askers = new();
    private readonly Action<Id<SideQuest>> _opens;
    private ScrollList? _list;
    private Seq<SideQuestView> _notes = [];
    private Id<SideQuest>? _picked;

    /// <summary>It says so where there are none.</summary>
    public bool SaysNone { get; init; }

    public SideNotes(KitTools kit, Action<Id<SideQuest>> opens)
    {
        (_kit, _opens, MouseFilter) = (kit, opens, MouseFilterEnum.Ignore);
        Resized += Build;
    }

    /// <param name="picked">Whose drawer is open.</param>
    public void Show(Seq<SideQuestView> notes, Id<SideQuest>? picked)
    {
        if (_notes == notes && _picked == picked) return;
        (_notes, _picked) = (notes, picked);
        Fill();
    }

    private void Build()
    {
        _list?.QueueFree();
        int across = Math.Max(1, (int)((Size.X + Gap) / (SideNote.Whole.X + Gap)));
        AddChild(_list = new(_kit, SideNote.Whole.Y + Above, () => new Slot(new(_kit, _opens)), Put, Line.Of("board/no-side-quests")) { Columns = across, Gap = Gap / 2, Size = Size, MouseFilter = MouseFilterEnum.Pass });
        Fill();
    }

    private void Fill()
    {
        if (_list is null) return;
        _list.Visible = SaysNone || _notes.Count > 0;
        _list.Show(_notes.Count);
    }

    private void Put(Control row, int at)
    {
        if (_kit.Book.Game is not { } game) return;
        SideNote note = ((Slot)row).Note;
        note.Show(_notes[at], _askers.Of(game, _notes[at].Id));
        (note.IsPicked, note.IsDark) = (_picked == _notes[at].Id, _picked is { } picked && picked != _notes[at].Id);
    }

    /// <summary>A note's place, with room for its pin and its ribbon.</summary>
    private sealed partial class Slot : Control
    {
        public Slot(SideNote note)
        {
            (Note, MouseFilter) = (note, MouseFilterEnum.Pass);
            AddChild(note);
            Resized += () => note.Position = new(MathF.Round((Size.X - note.Size.X) / 2), Above);
        }

        public SideNote Note { get; }
    }
}

/// <summary>The part of the board where the side quests hang: their notes, and the drawer of the one that is pressed, beside which the rest goes dark.</summary>
internal sealed partial class SideBoard : Control
{
    private const float ComesIn = .28f, GoesOut = .2f;
    private readonly Playing _playing;
    private readonly SideNotes _notes;
    private readonly SideDrawer _drawer;
    private readonly ColorRect _dark = new() { Color = Colours.Behind, Visible = false };
    private Id<SideQuest>? _open;
    private Tween? _moves;
    private Rect2 _wood;

    /// <param name="stock">What the fort's page knows of a good.</param>
    public SideBoard(KitTools kit, Playing playing, Func<Key<Stock.Good>, GoodView?> stock)
    {
        (_playing, MouseFilter) = (playing, MouseFilterEnum.Ignore);
        _notes = new(kit, Open);
        _drawer = new(kit, playing, stock, () => Close()) { Visible = false };
        _dark.GuiInput += happened => { if (happened is InputEventMouseButton { Pressed: true }) Close(); };
        foreach (Control part in new Control[] { _dark, _notes, _drawer }) AddChild(part);
        Resized += Place;
    }

    /// <summary>Where on it the notes hang.</summary>
    public Rect2 Wood { set { _wood = value; Place(); } }

    public void ShowNow(Reading game)
    {
        if (_open is { } id)
        {
            if (game.SideDrawer(id) is { } drawer) _drawer.Show(drawer);
            else Close();
        }
        _notes.Show(game.SideQuestNotes(), _open);
    }

    /// <summary>Pressed again, it closes.</summary>
    public void Open(Id<SideQuest> id)
    {
        if (_open == id)
        {
            Close();
            return;
        }
        if (_playing.Game() is not { } game || game.SideDrawer(id) is not { } drawer) return;
        bool wasOpen = _open is not null;
        _open = id;
        _drawer.Show(drawer);
        _notes.Show(game.SideQuestNotes(), id);
        if (wasOpen) return;
        if (!_drawer.Visible) (_drawer.Position, _dark.Modulate) = (new(-SideDrawer.Wide, 0), Colors.Transparent);
        (_drawer.Visible, _dark.Visible) = (true, true);
        Move(0, 1, ComesIn);
    }

    /// <returns>Whether it was open.</returns>
    public bool Close()
    {
        if (_open is null) return false;
        _open = null;
        if (_playing.Game() is { } game) _notes.Show(game.SideQuestNotes(), null);
        Move(-SideDrawer.Wide, 0, GoesOut);
        _moves!.Finished += () => (_drawer.Visible, _dark.Visible) = (false, false);
        return true;
    }

    private void Move(float to, float dark, float seconds)
    {
        _moves?.Kill();
        _moves = CreateTween().SetParallel();
        _moves.TweenProperty(_drawer, "position:x", to, seconds).SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.Out);
        _moves.TweenProperty(_dark, "modulate:a", dark, seconds);
    }

    private void Place()
    {
        _dark.Size = Size;
        _drawer.Size = new(SideDrawer.Wide, Size.Y);
        (_notes.Position, _notes.Size) = (_wood.Position, _wood.Size);
    }
}
