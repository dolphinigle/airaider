using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The band of paper under the Holiday Room: everybody else who has nothing to do, whoever waits longest first (point 4167). They are picked up from here.</summary>
internal sealed partial class IdleStrip : Control
{
    private const float Edge = 30, Between = 12, TagHigh = 52, Turn = 48;
    private readonly KitTools _kit;
    private readonly PictureBox _land;
    private readonly Dictionary<IdleCard, IdlerView> _cards = [];
    private readonly List<Node> _laid = [];
    private Tag? _tag;
    private HolidayView? _view;
    private int _first;

    public IdleStrip(KitTools kit)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        AddChild(_land = new(kit, "paper/buildings/holiday-room/br", fills: true) { Modulate = Colors.White with { A = .2f } });
        Resized += Lay;
    }

    /// <summary>Who is in hand, and to be swapped for somebody.</summary>
    public PersonView? Held
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            LayTag();
        }
    }

    public void Show(HolidayView view)
    {
        if (_view == view) return;
        _view = view;
        Lay();
    }

    /// <summary>Whose card it is at this point of the screen.</summary>
    public IdlerView? At(Vector2 onScreen) => _cards.FirstOrDefault(card => card.Key.GetGlobalRect().HasPoint(onScreen)).Value;

    public Control? CardOf(Id<Units.Unit> unit) => _cards.FirstOrDefault(card => card.Value.Who.Unit == unit).Key;

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawRect(new(0, 0, Size.X, 4), Colours.Ink);
    }

    private void Lay()
    {
        if (Size.X <= 0 || _view is not { } view) return;
        foreach (Node old in _laid) old.QueueFree();
        _laid.Clear();
        _cards.Clear();
        (_land.Position, _land.Size) = (Vector2.Zero, Size);
        _land.Visible = _kit.Pictures.Has(_land.Key);

        float room = Size.X - 2 * Edge, top = (Size.Y - WorkerCard.Whole.Y) / 2 + 6;
        int seen = InARow(room);
        bool hasPages = view.Idle.Count > seen;
        if (hasPages) seen = InARow(room - Turn - Between);
        int pages = Math.Max(1, (view.Idle.Count + seen - 1) / seen), page = Math.Min(_first / seen, pages - 1);
        foreach ((int at, IdlerView one) in view.Idle.Skip(page * seen).Take(seen).Index())
        {
            IdleCard card = new(_kit, one) { Position = new(Edge + at * (WorkerCard.Whole.X + Between), top) };
            _cards[card] = one;
            Put(card);
        }
        if (view.Idle.Count == 0) Put(new Words(_kit, Line.Of("fort-page/inside/nobody-idle"), TextSize.Strong) { Ink = Colours.Faint, Position = new(Edge, top), Size = new(room, WorkerCard.Whole.Y) });
        if (hasPages)
        {
            Put(new SignButton(_kit, "arrow", Line.Of("kit/before"), () => GoTo((page + pages - 1) % pages * seen), Turn) { Position = new(Size.X - Edge - Turn, top + 34) });
            Put(new SignButton(_kit, "arrow", Line.Of("kit/next"), () => GoTo((page + 1) % pages * seen), Turn) { IsMirrored = true, Position = new(Size.X - Edge - Turn, top + 94) });
        }
        LayTag();

        void Put(Control part)
        {
            AddChild(part);
            _laid.Add(part);
        }
    }

    private void GoTo(int first)
    {
        _first = first;
        Lay();
    }

    private void LayTag()
    {
        _tag?.QueueFree();
        _tag = null;
        if (_view is not { } view || Size.X <= 0) return;
        AddChild(_tag = Held is { } who
            ? new(_kit, Signs.Is + "on-vacation", Line.Of("fort-page/inside/swap-with", ("who", who.Name)), isLit: true)
            : new(_kit, Signs.Is + "idle", Line.Of("fort-page/inside/also-idle", ("count", Amount.Of(view.Idle.Count))), isLit: false));
        _tag.Position = new(24, -TagHigh + 14);
    }

    private static int InARow(float wide) => Math.Max(1, (int)((wide + Between) / (WorkerCard.Whole.X + Between)));

    /// <summary>What the strip is, on a plate at its upper edge.</summary>
    private sealed partial class Tag : Control
    {
        private readonly StyleBoxFlat _look = Sheet.LookOf(SheetKind.Card);

        public Tag(KitTools kit, string sign, Line says, bool isLit)
        {
            string words = kit.Book.Say(says);
            float wide = Words.WidthOf(words, TextSize.Strong, Weight.Heavy);
            (Size, MouseFilter) = (new(wide + 76, TagHigh), MouseFilterEnum.Ignore);
            if (isLit) _look.BgColor = Colours.Picked;
            AddChild(new Icon(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(9, 5), Size = new(42, 42) });
            AddChild(new Words(words, TextSize.Strong, Weight.Heavy) { Position = new(58, 0), Size = new(wide + 2, TagHigh) });
        }

        public override void _Draw() => DrawStyleBox(_look, new(Vector2.Zero, Size));
    }
}

/// <summary>Somebody with nothing to do: face, level, and for how long. Whoever may not come is pale, under a lock.</summary>
internal sealed partial class IdleCard : Control
{
    private static readonly Rect2 Portrait = new(11, 8, 116, 118), Number = new(8, 130, 122, 42);
    private readonly Texture2D _paper;
    private readonly bool _mayNot;

    public IdleCard(KitTools kit, IdlerView of)
    {
        (_paper, _mayNot, TextureFilter) = (UnitCard.PaperOf(of.Who.Star), of.WhyNot is not null, TextureFilterEnum.LinearWithMipmaps);
        CustomMinimumSize = Size = WorkerCard.Whole;
        MouseDefaultCursorShape = CursorShape.PointingHand;
        Line name = Line.Of("kit/name", ("name", of.Who.Name));
        this.Tells(kit, of.WhyNot is { } why ? new(name, why) : new(name));
        if (_mayNot) Material = Colours.Locked;
        Put(new PictureBox(kit, $"people/{of.Who.Look}/face-1", fills: true), Portrait);
        AddChild(new LevelDisc(of.Who.Level) { Position = new(2, 2), Scale = new(1.15f, 1.15f), UseParentMaterial = _mayNot });
        if (_mayNot) Put(new Icon(kit, "states-of-things-and-buildings/locked", null), Corner());
        else if (of.Who.Standing == Units.Standing.Thrall) Put(new Icon(kit, Signs.Is + "thrall", null), Corner());

        const float Sign = 34;
        string says = kit.Book.Say(of.Weeks == 0 ? Line.Of("fort-page/inside/new-here") : RecoveryBlock.WeeksOf(of.Weeks));
        float wide = Math.Min(Words.WidthOf(says, TextSize.Plain, Weight.Heavy), Number.Size.X - Sign - 3), left = Number.Position.X + (Number.Size.X - Sign - 3 - wide) / 2;
        Put(new Icon(kit, Signs.Is + "idle", null), new(left, Number.Position.Y + 4, Sign, Sign));
        Put(new Words(says, TextSize.Plain, Weight.Heavy) { GivesWay = true }, new(left + Sign + 3, Number.Position.Y, wide + 1, Number.Size.Y));

        static Rect2 Corner() => new(Portrait.End.X - 38, Portrait.Position.Y + 2, 38, 38);
    }

    public override void _Draw() => DrawTextureRect(_paper, new(Vector2.Zero, Size), false);

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        (part.Position, part.Size, part.UseParentMaterial, part.MouseFilter) = (where.Position, where.Size, _mayNot, MouseFilterEnum.Ignore);
        AddChild(part);
    }
}
