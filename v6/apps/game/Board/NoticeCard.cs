using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Asked;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>What of a notice the board's help speaks of.</summary>
internal enum NoticePart { Level, Seats, Win, Hurt, Foes, Route, Rewards }

/// <summary>
/// A quest's notice, pinned to the board on the paper of whoever asks (picture quest-1-selection). Always the same layout, a raid's too. On the squad's page it
/// fills the column (quest-2-assignment): larger, with what whoever asks has written, and without the route, which stands over the squad there.
/// </summary>
internal sealed partial class NoticeCard : Pressable
{
    public static readonly Vector2 Whole = new(400, 462);
    private const float StampWide = 190, Seal = 92, Pin = 34, PaperShape = 1140f / 872, LargestPrize = 1.2f, LargestInColumn = 1.75f, TitleHigh = 42, SignsHigh = 34;
    private readonly Action<Id<Quest>> _picks;
    private readonly Control _inside = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Words _win, _hurt;
    private QuestNotice? _notice;
    private GiverPaper _paper = null!;
    private RedStamp? _stamp;
    private Words? _asks;
    private Vector2 _whole = Whole;
    private bool _isColumn;

    public NoticeCard(KitTools kit, Action<Id<Quest>> picks) : base(kit, () => { })
    {
        (_picks, Size, CustomMinimumSize) = (picks, Whole, Whole);
        AddChild(_inside);
        _win = new("", TextSize.Heading, Weight.Heavy) { Ink = Colours.Card, Align = HorizontalAlignment.Center, GivesWay = true, Size = new(Seal - 14, 40) };
        _hurt = new("", TextSize.Plain, Weight.Bold) { GivesWay = true, Size = new(64, 30) };
    }

    protected override string PressSound => "paper";

    /// <summary>The right mouse button on its picture opens whoever waits there.</summary>
    public override void _GuiInput(InputEvent happened)
    {
        if (happened is InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.Right } button && button.Position.Y > PictureTop && button.Position.Y < PictureEnds && _notice is { } notice && Kit.Book.Game?.LeaderPage(notice.Id) is { } enemy)
        {
            AcceptEvent();
            Kit.Sound("click");
            Kit.AsksFoe(enemy);
        }
        else base._GuiInput(happened);
    }

    public Id<Quest>? Id => _notice?.Id;
    /// <summary>On the squad's page the two gauges say it, so the notice doesn't (point 2981).</summary>
    public bool HasChance { get; init; } = true;

    /// <summary>It fills a column of this size.</summary>
    public void Fills(Vector2 column)
    {
        if (_whole == column && _isColumn) return;
        (_whole, _isColumn, _notice, Size, CustomMinimumSize) = (column, true, null, column, column);
    }

    /// <summary>What whoever asks has written, in a column. None: it isn't found yet.</summary>
    public string? Asks { private get; set { field = value; _asks?.Text = value ?? ""; } }

    protected override void Act()
    {
        if (_notice is { } notice) _picks(notice.Id);
    }

    /// <summary>Their squad leaves as the week ends.</summary>
    public bool IsSent
    {
        get => _stamp is not null;
        set
        {
            if (value == IsSent) return;
            _stamp?.QueueFree();
            _stamp = null;
            if (!value) return;
            AddChild(_stamp = new(Kit, Line.Of("board/sent"), StampWide, TextSize.Title));
            _stamp.Position = new((_whole.X - StampWide) / 2 - 14, PictureEnds - _stamp.Size.Y - 16);
        }
    }

    /// <summary>It is stamped now.</summary>
    public void Send()
    {
        IsSent = true;
        _stamp!.Land();
        Kit.Sound("stamp");
    }

    /// <param name="chance">None: it isn't known yet, or nobody could go.</param>
    public void Show(QuestNotice notice, Key<Season> season, QuestChance? chance, Func<Key<Units.Skill>, Line> nameOf, float sharpness)
    {
        (_win.Text, _hurt.Text) = chance is null ? ("…", "…") : (Percent(chance.Won), Percent(chance.Hurt));
        IsPicked = HasChance && notice.IsSent;
        if (notice.Equals(_notice)) return;
        _notice = notice;
        foreach (Node old in _inside.GetChildren())
        {
            _inside.RemoveChild(old);
            if (old != _win && old != _hurt) old.QueueFree();
        }
        _paper = GiverPaper.Of(notice);
        float wide = _whole.X - 2 * Edge, title = _isColumn ? 56 : TitleHigh, signs = _isColumn ? 44 : SignsHigh;
        _inside.AddChild(new Ornament(Kit, _paper.Piece) { Size = _whole, Keeps = _isColumn ? [_paper.Side, _paper.From, _paper.Side, 1 - _paper.To] : null });
        _inside.AddChild(new Ornament(Kit, "pin") { Position = new((_whole.X - Pin) / 2, 4 - Pin / 2), Size = new(Pin, Pin) });
        Banner(notice);
        _inside.AddChild(new NoticePicture(Kit, notice.Enemy.Where, notice.Enemy.Drawn, season, new(wide, PictureEnds - PictureTop), sharpness) { Position = new(Edge, PictureTop) });
        Level(notice);
        Conditions(notice);

        float down = PictureEnds + 3;
        if (HasChance) _inside.AddChild(new Ornament(Kit, "win-seal") { Position = new(_whole.X - Seal - 2, PictureEnds - Seal * .64f), Size = new(Seal, Seal) });
        _win.Position = new(_whole.X - Seal + 5, PictureEnds - Seal * .64f + (Seal - 40) / 2);
        if (HasChance) _inside.AddChild(_win);
        _inside.AddChild(new Words(Kit, notice.Called, _isColumn ? TextSize.Title : TextSize.Family, Weight.Heavy) { GivesWay = true, Least = (int)TextSize.Small, Position = new(Edge, down), Size = new(HasChance ? wide - Seal + 8 : wide, title) });
        down += title;
        Foes(notice, down, signs);
        if (HasChance) _inside.AddChild(new Icon(Kit, "quest-and-route/injury-chance", Line.Of("board/injury"), IconSize.Small) { Position = new(_whole.X - Edge - 98, down + 1), Size = new(32, 32) });
        _hurt.Position = new(_whole.X - Edge - 62, down + 2);
        if (HasChance) _inside.AddChild(_hurt);
        down += signs + 4;
        float ends = _whole.Y - PaperHigh * (1 - _paper.To);
        if (_isColumn)
        {
            _inside.AddChild(_asks = new(Asks ?? "", TextSize.Plain) { Wraps = true, Ink = Colours.Faint, Position = new(Edge + 4, down + 8), Size = new(wide - 8, ends - PrizeTile.High * LargestInColumn - down - 16) });
            Rewards(notice, ends);
        }
        else
        {
            _inside.AddChild(new RouteRow(Kit, notice, nameOf, new(wide - 6, 46)) { Position = new(Edge + 3, down) });
            // Of the one that is ready "Call Back" stands at the foot, and the rewards make room.
            Rewards(notice, MathF.Max(down + 48 + PrizeTile.High * LargestPrize, ends - (notice.IsSent && HasChance ? 22 : 0)));
        }
        QueueRedraw();
    }

    /// <summary>Where a line to one of its parts ends, as it hangs on the board.</summary>
    internal Vector2 PointAt(NoticePart part)
    {
        float signs = PictureEnds + 3 + TitleHigh + SignsHigh / 2, left = Edge + 2, right = _whole.X - Edge - 2;
        return part switch
        {
            NoticePart.Level => new(Edge + 9, PictureTop + 24),
            NoticePart.Seats => new(right - 7, PictureTop + 24),
            NoticePart.Win => new(_whole.X - 12, PictureEnds - Seal * .14f),
            NoticePart.Hurt => new(right, signs),
            NoticePart.Foes => new(left, signs),
            NoticePart.Route => new(left, signs + SignsHigh / 2 + 4 + 23),
            _ => new(left, _whole.Y - PaperHigh * (1 - _paper.To) - PrizeTile.High * LargestPrize / 2),
        };
    }

    // The paper's upper edge and foot are as large in a column as on a whole paper of its width.
    private float PaperHigh => _isColumn ? MathF.Round(_whole.X * PaperShape) : _whole.Y;
    private float PictureEnds => _isColumn ? PictureTop + MathF.Round(_whole.Y * .36f) : 206;
    private float Edge => MathF.Round(_whole.X * _paper.Side);
    private float PictureTop => MathF.Round(PaperHigh * _paper.From);
    private bool IsPicked { get; set { field = value; QueueRedraw(); } }

    public override void _Draw()
    {
        if (_notice is null) return;
        // Its shadow on the wood; of the one that is picked, a glow.
        StyleBoxFlat under = new() { BgColor = Colors.Transparent, ShadowColor = IsPicked ? Colours.Picked : Colours.Shadow, ShadowSize = IsPicked ? 24 : 9, ShadowOffset = new(0, IsPicked ? 0 : 5) };
        under.SetCornerRadiusAll(8);
        DrawStyleBox(under, new Rect2(Vector2.Zero, _whole).Grow(-5));
    }

    protected override void Changed() => Modulate = State is PressState.Under or PressState.Pressed ? new(1.06f, 1.06f, 1.06f) : Colors.White;

    private void Banner(QuestNotice notice)
    {
        (string icon, Line says) = notice switch
        {
            { Origin: not Origin.Ordinary } => ("time/deadline-of-a-threat", new Line("board/weeks", [new("weeks", Amount.Of(notice.WeeksLeft))])),
            { Client: { } client } => ("faction-marks/" + client.Faction, client.Name),
            _ => ("quest-and-route/company-s-own-work", Line.Of("board/company-work")),
        };
        float text = Math.Min(250, Words.WidthOf(Kit.Book.Say(says), TextSize.Plain, Weight.Bold) + 4), from = (_whole.X - text - 36) / 2, middle = MathF.Round(PaperHigh * _paper.Name);
        Icon whose = new(Kit, icon, null) { CustomMinimumSize = Vector2.Zero, Position = new(from, middle - 15), Size = new(30, 30) };
        _inside.AddChild(notice is { Origin: Origin.Ordinary, Client: { } giver } ? whose.Asking(Kit, new Topic.OfFaction(giver.Faction)) : whose);
        _inside.AddChild(new Words(Kit, says, TextSize.Plain, Weight.Bold) { Ink = _paper.IsPale ? Colours.Ink : Colours.OnDark, GivesWay = true, Position = new(from + 36, middle - 16), Size = new(text, 32) });
    }

    private void Level(QuestNotice notice)
    {
        const float Skull = 24, High = 34;
        string level = Kit.Book.Say(new Line("board/level", [new("level", Amount.Of(notice.Level))]));
        float text = Words.WidthOf(level, TextSize.Plain, Weight.Bold) + 4, wide = notice.Skulls * (Skull + 2) + text + 24;
        NailedPlate plate = new(Colours.Rarity(Math.Min(5, notice.Skulls + 1)).Darkened(.15f)) { Position = new(Edge + 7, PictureTop + 7), Size = new(wide, High) };
        for (int skull = 0; skull < notice.Skulls; skull++) plate.AddChild(new Icon(Kit, "quest-and-route/difficulty", null) { CustomMinimumSize = Vector2.Zero, Position = new(9 + skull * (Skull + 2), 5), Size = new(Skull, Skull) });
        plate.AddChild(new Words(level, TextSize.Plain, Weight.Bold) { Ink = Colours.Card, Position = new(14 + notice.Skulls * (Skull + 2), 0), Size = new(text, High) });
        _inside.AddChild(plate);
        float seats = notice.Size * 26 + 12;
        _inside.AddChild(new Seats(notice.Size, notice.Squad.Count) { Position = new(_whole.X - Edge - 7 - seats, PictureTop + 7), Size = new(seats, High) });
    }

    /// <summary>What lies on it for some weeks, on the picture's lower left corner.</summary>
    private void Conditions(QuestNotice notice)
    {
        foreach ((int number, ConditionOnNotice on) in notice.Conditions.AsEnumerable().Index())
        {
            NailedPlate plate = new(Colours.Plate) { Position = new(Edge + 7 + number * 48, PictureEnds - 50), Size = new(43, 43) };
            plate.AddChild(new Icon(Kit, People.Signs.Of(on.What), on.About) { CustomMinimumSize = Vector2.Zero, Position = new(4, 4), Size = new(35, 35) }.Asking(Kit, new Topic.OfCondition(on.What)));
            _inside.AddChild(plate);
        }
    }

    private void Foes(QuestNotice notice, float down, float side)
    {
        float at = Edge;
        if (notice.Enemy.WeakTo is { } weak) Kind(weak, isGood: true);
        if (notice.Enemy.Resists is { } resists) Kind(resists, isGood: false);
        foreach (ModView mod in notice.Mods.AsEnumerable())
        {
            _inside.AddChild(new Icon(Kit, FightSigns.Of(mod.Mod), mod.Name) { CustomMinimumSize = Vector2.Zero, Position = new(at, down), Size = new(side, side) }.Asking(Kit, new Topic.OfFoeMod(mod.Mod)));
            at += side + 6;
        }

        void Kind(Named<Units.DamageKind> kind, bool isGood)
        {
            Line says = new(isGood ? "board/weak" : "board/resists", [new("kind", kind.Name)]);
            _inside.AddChild(new Icon(Kit, "damage-types/" + kind.Key, says) { CustomMinimumSize = Vector2.Zero, Position = new(at, down), Size = new(side, side) }.Asking(Kit, new Topic.OfDamage(kind.Key)));
            _inside.AddChild(new UpOrDown(isGood) { Position = new(at + side, down + side / 2 - 6), Size = new(14, 14) });
            at += side + 24;
        }
    }

    /// <summary>Gold at the left, and the cards beside it as large as there is room for.</summary>
    /// <param name="ends">Here they stand.</param>
    private void Rewards(QuestNotice notice, float ends)
    {
        const float Between = 6;
        LootView[] loot = [.. notice.Loot.Take(3)];
        float coin = _isColumn ? 54 : 50, gold = coin + (_isColumn ? 96 : 92), room = _whole.X - 2 * Edge - gold;
        float large = Math.Min(_isColumn ? LargestInColumn : LargestPrize, (room / Math.Max(1, loot.Length) - Between) / PrizeTile.Wide), high = PrizeTile.High * large, middle = ends - high / 2;
        _inside.AddChild(new Icon(Kit, "company-numbers/gold", null) { CustomMinimumSize = Vector2.Zero, Position = new(Edge, middle - coin / 2), Size = new(coin, coin) });
        _inside.AddChild(new Words(Numbers.Rounded(notice.Gold), TextSize.Family, Weight.Heavy) { GivesWay = true, Position = new(Edge + coin + 6, middle - 24), Size = new(gold - coin - 10, 48) });
        foreach ((int number, LootView one) in loot.Index().Reverse())
            _inside.AddChild(new PrizeTile(Kit, one, large) { Position = new(_whole.X - Edge - (loot.Length - number) * (PrizeTile.Wide * large + Between) + Between, ends - high) });
    }

    internal static string Percent(Share share) => $"{Rounding.Divide(share.Parts * 100L, Share.Whole)}%";
}
