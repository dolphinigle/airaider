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

/// <summary>Where the squad stands, and how long a centimetre of them is.</summary>
/// <param name="Squad">Front to back. None: they share out their half of the stage among them.</param>
internal sealed record Standing(float Centimetre, IReadOnlyList<float>? Squad)
{
    /// <summary>Where the floor is when nothing lies under it.</summary>
    public const float FloorOfAPage = 1004;
    /// <summary>Where their feet are; a painted room lies so that its floor line is there.</summary>
    public float Floor { get; init; } = FloorOfAPage;
    /// <summary>How much higher than the stage the painted room is.</summary>
    public float Room { get; init; } = 1;

    /// <summary>On the left, with the foes before them, over the strip with their cards (docs/design/v6-midquest-measures.md).</summary>
    public static readonly Standing InAFight = new(BattleStage.Centimetre, Squad: null) { Floor = BattleStage.Floor, Room = BattleStage.Centimetre / 2.35f };
}

/// <summary>The stage of a quest: a room, the squad on the left, the foes on the right, and everything that flies between them.</summary>
internal sealed partial class BattleStage : Control
{
    // Measured from the accepted pictures of this screen (docs/design/v6-midquest-measures.md), on a stage of 1920 x 1080. Below the floor lies the strip.
    public const float Wide = 1920, High = 1080, Floor = 815, Centimetre = 2.45f;
    /// <summary>A painted room has its floor line here, as a share of its height.</summary>
    private const float RoomFloor = .93f, Edge = 56, Between = 110;
    /// <summary>A huge one stands so much nearer to us, and its foremost claw so far before the others' (D-1103 point 4356).</summary>
    private const float Nearer = 30, ForwardMost = 85, HeadWide = 150;

    private readonly Picture _room;
    private readonly float _floor;
    private readonly Node2D _all = new(), _people = new();
    private readonly EffectPlayer _inRoom = new() { MostLasting = 24 }, _air = new();
    private readonly Dictionary<Who, Actor> _actors = [];
    private double _speed = 1;
    private float _large = 1;
    private Vector2 _beside, _shake;
    private CanvasItem? _before;

    /// <param name="squad">Their sheets, front to back: "people/orc-man/cooking-2".</param>
    /// <param name="foes">The same, the front first: "enemies/bandits-rogue-boss-a".</param>
    /// <param name="behind">What is seen where the picture is open: the land.</param>
    public BattleStage(KitTools kit, StagePlace place, IReadOnlyList<string> squad, IReadOnlyList<string> foes, float sharpness, Node2D? behind = null, Standing? stands = null)
    {
        stands ??= Standing.InAFight;
        _floor = stands.Floor;
        (ClipContents, Size) = (true, new(Wide, High));
        _room = kit.Pictures.Show(place.Picture, sharpness);
        Rect2 lies = Lies(_room.Size, stands);
        _room.Drawn = lies.Size.Y / _room.Size.Y * sharpness;
        if (behind is not null) _all.AddChild(behind);
        _all.AddChild(new Backdrop(_room, lies));
        foreach (Node part in new Node[] { _inRoom, _people, _air }) _all.AddChild(part);
        AddChild(_all);
        foreach (Effects.Effect effect in Marks.On(_room, lies, Centimetre, Marks.Of(kit.Tables, place.Marks, place.Name), isWorking: false)) _inRoom.Play(effect);
        for (int number = squad.Count - 1; number >= 0; number--) Add(new(Side.Squad, number), squad[number], stands.Centimetre);
        for (int number = foes.Count - 1; number >= 0; number--) Add(new(Side.Foes, number), foes[number], Centimetre);
        if (stands.Squad is { } places) for (int number = 0; number < squad.Count; number++) Stand(_actors[new(Side.Squad, number)], places[number]);
        else LineUp(Side.Squad, squad.Count, Edge, Wide / 2 - Between / 2);
        LineUp(Side.Foes, foes.Count, Wide / 2 + Between / 2, Wide - Edge);
        _people.AddChild(Lines);
        _people.AddChild(Veil);
        Lines.In = 0;

        void Add(Who who, string sheet, float centimetre)
        {
            Actor actor = new(kit, sheet, who.Number * 2 + (int)who.Side, centimetre, looksLeft: who.Side == Side.Foes, sharpness);
            _actors[who] = actor;
            _people.AddChild(actor);
        }
    }

    /// <summary>Where the painted room is: as wide as it was painted for its height, and never so narrow that a side of the stage stays empty.</summary>
    public static Rect2 Lies(Vector2 picture, Standing stands)
    {
        float high = Math.Max(High * stands.Room, Wide * picture.Y / picture.X), wide = high * picture.X / picture.Y;
        return new((Wide - wide) / 2, stands.Floor - RoomFloor * high, wide, high);
    }

    /// <summary>Which of the foes stands there, the front one first. None: nobody.</summary>
    public int? OneAt(Side side, Vector2 at) => _actors.Where(one => one.Key.Side == side && one.Value.Modulate.A > .5f && one.Value.Covers(at)).Select(one => (int?)one.Key.Number).Min();

    /// <summary>They fill their half: each has as much of it as they are wide, and the rest is shared out evenly. Who stands in front is next to the middle.</summary>
    private void LineUp(Side side, int count, float from, float to)
    {
        if (count == 0) return;
        Actor[] line = [.. Enumerable.Range(0, count).Select(number => _actors[new(side, number)])];
        float free = (to - from - line.Sum(one => one.Wide)) / count, at = from, between = 0;
        // One alone that is wider than the foes' half comes nearer to the squad, and runs off the stage with its tail.
        if (free < 0 && count == 1 && line[0].IsHuge)
        {
            Stand(line[0], Math.Max(from - ForwardMost, from + free / 2) - line[0].Leftmost);
            return;
        }
        // Too wide for their half: then they stand before each other, but nobody over its edge.
        if (free < 0) (free, between) = (0, count > 1 ? free * count / (count - 1) : 0);
        foreach (Actor one in side == Side.Squad ? line.Reverse() : line)
        {
            Stand(one, at + free / 2 - one.Leftmost);
            at += one.Wide + free + between;
        }
    }

    public Veil Veil { get; } = new();
    /// <summary>It falls over everybody but these.</summary>
    public void Veiled(IEnumerable<Who> but)
    {
        if (_before is { } before) _people.MoveChild(before, -1);
        _people.MoveChild(Veil, -1);
        _people.MoveChild(Lines, -1);
        foreach (Who who in but) _people.MoveChild(_actors[who], -1);
    }

    private void Stand(Actor one, float at) => one.Home = one.Position = new(at, _floor + (one.IsHuge ? Nearer : 0));

    public CritLines Lines { get; } = new();
    public EffectPlayer Air => _air;
    /// <summary>It hangs in the room, behind everybody and everything that stands there: fog, a cold light. The last one added lies farthest back.</summary>
    public void AddBehind(CanvasItem drawing)
    {
        _people.AddChild(drawing);
        _people.MoveChild(drawing, 0);
    }

    /// <summary>It stands there as the people do, in the same air and light, right behind the last of them: a curio, a treasure, a banner (D-1103, film 4).</summary>
    public void AddAmong(CanvasItem drawing)
    {
        int behind = _actors.Values.Select(actor => actor.GetIndex()).DefaultIfEmpty(_people.GetChildCount()).Min();
        _people.AddChild(drawing);
        _people.MoveChild(drawing, behind);
    }

    /// <summary>It lies before everybody, and under what falls over them in the great moments.</summary>
    public void AddBefore(CanvasItem drawing)
    {
        _people.AddChild(drawing);
        _before = drawing;
    }

    /// <summary>How far to the left the enemies reach who are still to be seen. None: there are none.</summary>
    public float? FoesFrom => _actors.Where(one => one.Key.Side == Side.Foes && one.Value.Modulate.A > .5f && one.Value.Visible).Select(one => (float?)(one.Value.Position.X + one.Value.Leftmost)).Min();

    public Actor this[Who who] => _actors[who];
    /// <summary>Everybody from the crown of their head down, as wide as a head, where they stand in the fight.</summary>
    public IReadOnlyList<Rect2> Heads => [.. _actors.Values.Select(one => new Rect2(one.Home + new Vector2(one.Ahead - HeadWide / 2, -one.Tall * one.Centimetre), HeadWide, one.Tall * one.Centimetre))];
    public bool HasIds { set { foreach (Actor actor in _people.GetChildren().OfType<Actor>()) actor.HasId = value; } }
    public Vector2 Shake { set { _shake = value; See(); } }

    /// <summary>One looks at it from nearer, and it may shake.</summary>
    /// <param name="large">1: as it is.</param>
    /// <param name="about">This place stays where it is.</param>
    public void Look(float large, Vector2 about, Vector2 shaken)
    {
        (_large, _beside) = (large, about * (1 - large) + shaken);
        See();
    }

    private void See() => _all.Transform = new(0, new(_large, _large), 0, _beside + _shake);

    /// <summary>It lies over everybody, and goes with the stage.</summary>
    public void AddOver(Node2D drawing) => _all.AddChild(drawing);

    /// <summary>A place on the stage, on the page it is seen on.</summary>
    public Vector2 OnPage(Vector2 at) => _all.Transform * at;

    /// <summary>Everybody on it moves by the clock of what is shown.</summary>
    public void Pass(double seconds)
    {
        foreach (Actor actor in _people.GetChildren().OfType<Actor>()) actor.Pass((float)(seconds * _speed));
    }

    /// <summary>How fast what flies about does so: slower while a great blow is held.</summary>
    public double Speed
    {
        set
        {
            _speed = value;
            (_air.Speed, _inRoom.Speed) = (value, value);
            foreach (Actor actor in _actors.Values) actor.Aura.Speed = value;
        }
    }

    /// <summary>Those it is about stand before all others, and before the lines of a critical hit.</summary>
    public void Forward(params IEnumerable<Who> whom)
    {
        _people.MoveChild(Lines, -1);
        foreach (Who who in whom) _people.MoveChild(_actors[who], -1);
        if (_before is { } before) _people.MoveChild(before, -1);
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
