using Godot;
using Misfits.Fight;
using Misfits.Game.Effects;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;
using Marks = Misfits.Game.Effects.Marks;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Battle;

/// <summary>Where a quest is seen.</summary>
/// <param name="Picture">"rooms/q108-r6".</param>
/// <param name="Marks">The table that says what moves in it, and its name there.</param>
internal sealed record StagePlace(string Picture, string Marks, string Name)
{
    public static StagePlace OnTheWay(string room) => new($"rooms/{room}", "places/quests/effects", room);
}

/// <summary>The stage of a quest: a room, the squad on the left, the foes on the right, and everything that flies between them.</summary>
internal sealed partial class BattleStage : Control
{
    // The places of the accepted live page (E-0716), on a stage of 1920 x 1080.
    public const float Wide = 1920, High = 1080, Floor = 1004, Centimetre = 2.35f;
    private static readonly float[] Ours = [654, 400, 176], Theirs = [1158, 1470, 1740, 1610];

    private readonly Picture _room;
    private readonly Rect2 _lies = new((Wide - High * 2) / 2, 0, High * 2, High);
    private readonly Node2D _all = new(), _people = new();
    private readonly EffectPlayer _inRoom = new() { MostLasting = 24 }, _air = new();
    private readonly Dictionary<Who, Actor> _actors = [];

    /// <param name="squad">Their sheets, front to back: "people/orc-man/cooking-2".</param>
    /// <param name="foes">The same: "enemies/bandits-rogue-boss-a".</param>
    /// <param name="behind">What is seen where the picture is open: the land.</param>
    public BattleStage(KitTools kit, StagePlace place, IReadOnlyList<string> squad, IReadOnlyList<string> foes, float sharpness, Node2D? behind = null)
    {
        (ClipContents, Size) = (true, new(Wide, High));
        _room = kit.Pictures.Show(place.Picture, High * 2 / 1774 * sharpness);
        if (behind is not null) _all.AddChild(behind);
        _all.AddChild(new Backdrop(_room, _lies));
        foreach (Node part in new Node[] { _inRoom, _people, _air }) _all.AddChild(part);
        AddChild(_all);
        foreach (Effect effect in Marks.On(_room, _lies, Centimetre, Marks.Of(kit.Tables, place.Marks, place.Name), isWorking: false)) _inRoom.Play(effect);
        for (int number = squad.Count - 1; number >= 0; number--) Add(new(Side.Squad, number), squad[number], Ours[number]);
        for (int number = foes.Count - 1; number >= 0; number--) Add(new(Side.Foes, number), foes[number], Theirs[number]);
        _people.AddChild(Lines);
        Lines.In = 0;

        void Add(Who who, string sheet, float x)
        {
            Actor actor = new(kit, sheet, who.Number * 2 + (int)who.Side, Centimetre, looksLeft: who.Side == Side.Foes, sharpness) { Position = new(x, Floor), Home = new(x, Floor) };
            _actors[who] = actor;
            _people.AddChild(actor);
        }
    }

    public CritLines Lines { get; } = new();
    public EffectPlayer Air => _air;
    /// <summary>Nobody stands nearer to the player than those who fight.</summary>
    public void AddBehind(Node2D drawing)
    {
        _people.AddChild(drawing);
        _people.MoveChild(drawing, 0);
    }

    public Actor this[Who who] => _actors[who];
    public Vector2 Shake { set => _all.Position = value; }

    /// <summary>How fast what flies about does so: slower while a great blow is held.</summary>
    public double Speed
    {
        set
        {
            (_air.Speed, _inRoom.Speed) = (value, value);
            foreach (Actor actor in _actors.Values) actor.Aura.Speed = value;
        }
    }

    /// <summary>Those it is about stand before all others, and before the lines of a critical hit.</summary>
    public void Forward(params IEnumerable<Who> whom)
    {
        _people.MoveChild(Lines, -1);
        foreach (Who who in whom) _people.MoveChild(_actors[who], -1);
    }

    public void Add(Node2D drawing) => _people.AddChild(drawing);

    public override void _ExitTree() => _room.Dispose();

    private sealed partial class Backdrop : Node2D
    {
        private readonly Picture _room;
        private readonly Rect2 _lies;

        public Backdrop(Picture room, Rect2 lies)
        {
            (_room, _lies) = (room, lies);
            room.Changed += QueueRedraw;
        }

        public override void _ExitTree() => _room.Changed -= QueueRedraw;

        public override void _Draw()
        {
            if (_room.Texture is { } open) DrawTextureRect(open, _lies, false);
        }
    }
}
