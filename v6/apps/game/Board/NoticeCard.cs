using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>A quest's notice, pinned to the board on the paper of whoever asks (picture quest-1-selection). Always the same layout, a raid's too.</summary>
internal sealed partial class NoticeCard : Pressable
{
    public static readonly Vector2 Whole = new(376, 456);
    private const float Edge = 15, PictureTop = 52, PictureHigh = 150, Seal = 78, Reward = 84;
    private static readonly Color Raid = new("#c9635a"), RaidPaper = new("#f0cfc0"), Threat = new("#a4562a");
    private readonly Action<Id<Quest>> _picks;
    private readonly Control _inside = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Words _win, _hurt;
    private QuestNotice? _notice;

    public NoticeCard(KitTools kit, Action<Id<Quest>> picks) : base(kit, () => { })
    {
        (_picks, Size, CustomMinimumSize) = (picks, Whole, Whole);
        AddChild(_inside);
        _win = new("", TextSize.Strong, Weight.Heavy) { Ink = Colours.Card, Align = HorizontalAlignment.Center, GivesWay = true, Size = new(Seal - 16, 34) };
        _hurt = new("", TextSize.Plain, Weight.Bold) { GivesWay = true, Size = new(64, 30) };
    }

    protected override string PressSound => "paper";

    public Id<Quest>? Id => _notice?.Id;
    /// <summary>On the squad's page the two gauges say it, so the notice doesn't (point 2981).</summary>
    public bool HasChance { get; init; } = true;

    protected override void Act()
    {
        if (_notice is { } notice) _picks(notice.Id);
    }

    /// <param name="chance">None: it isn't known yet, or nobody could go.</param>
    public void Show(QuestNotice notice, Key<Season> season, QuestChance? chance, bool isPlanned, Func<Key<Units.Skill>, Line> nameOf, float sharpness)
    {
        (_win.Text, _hurt.Text) = chance is null ? ("…", "…") : (Percent(chance.Won), Percent(chance.Hurt));
        IsPicked = isPlanned;
        if (notice.Equals(_notice)) return;
        _notice = notice;
        foreach (Node old in _inside.GetChildren())
        {
            _inside.RemoveChild(old);
            if (old != _win && old != _hurt) old.QueueFree();
        }
        float wide = Whole.X - 2 * Edge;
        Banner(notice);
        _inside.AddChild(new NoticePicture(Kit, notice.Enemy.Where, notice.Enemy.Drawn, season, new(wide, PictureHigh), sharpness) { Position = new(Edge, PictureTop) });
        Level(notice);
        Conditions(notice);

        float down = PictureTop + PictureHigh + 6;
        if (HasChance) _inside.AddChild(new WaxSeal { Position = new(Whole.X - Seal - 4, PictureTop + PictureHigh - Seal * .62f), Size = new(Seal, Seal) });
        _win.Position = new(Whole.X - Seal + 4, PictureTop + PictureHigh - Seal * .62f + (Seal - 34) / 2);
        if (HasChance) _inside.AddChild(_win);
        _inside.AddChild(new Words(Kit, notice.Called, TextSize.Strong, Weight.Heavy) { GivesWay = true, Position = new(Edge, down), Size = new(HasChance ? wide - Seal + 6 : wide, 38) });
        down += 42;
        Foes(notice, down);
        if (HasChance) _inside.AddChild(new Icon(Kit, "quest-and-route/injury-chance", Line.Of("board/injury"), IconSize.Small) { Position = new(Whole.X - Edge - 98, down + 1), Size = new(32, 32) });
        _hurt.Position = new(Whole.X - Edge - 62, down + 2);
        if (HasChance) _inside.AddChild(_hurt);
        down += 42;
        _inside.AddChild(new RouteRow(Kit, notice, nameOf, new(wide - 6, 50)) { Position = new(Edge + 3, down) });
        Rewards(notice, Whole.Y - Reward - 14);
        QueueRedraw();
    }

    private bool IsPicked { get; set { field = value; QueueRedraw(); } }

    public override void _Draw()
    {
        if (_notice is not { } notice) return;
        (Color rim, Color paper) = notice switch
        {
            { Origin: Origin.AtHome } => (Raid, RaidPaper),
            { Origin: Origin.Outside } => (Threat, Colours.Paper),
            { Client: { } client } => (new Color(client.Cloth), Colours.Card),
            _ => (Colours.Faint, Colours.Paper),
        };
        bool isUnder = State is PressState.Under or PressState.Pressed;
        if (IsPicked) DrawStyleBox(Round(Colours.Picked with { A = .55f }, default, 0, 22), new Rect2(Vector2.Zero, Whole).Grow(7));
        DrawStyleBox(Round(isUnder ? paper.Lightened(.35f) : paper, rim, 7, 10), new(Vector2.Zero, Whole));
        DrawRect(new Rect2(Vector2.Zero, Whole).Grow(-9), rim with { A = .5f }, false, 1.5f);
        foreach (float line in new[] { PictureTop + PictureHigh + 88, Whole.Y - Reward - 20 }) DrawLine(new(Edge, line), new(Whole.X - Edge, line), Colours.Faint with { A = .45f }, 1.5f);
        // The brass pin.
        Vector2 pin = new(Whole.X / 2, 3);
        DrawCircle(pin + new Vector2(2, 3), 10, Colours.Shadow, antialiased: true);
        DrawCircle(pin, 10, Colours.Ink, antialiased: true);
        DrawCircle(pin, 8.4f, Colours.Gilt, antialiased: true);
        DrawCircle(pin - new Vector2(2.6f, 2.8f), 2.8f, Colours.Card, antialiased: true);
    }

    protected override void Changed() => QueueRedraw();

    private void Banner(QuestNotice notice)
    {
        (string icon, Line says) = notice switch
        {
            { Origin: not Origin.Ordinary } => ("time/deadline-of-a-threat", new Line("board/weeks", [new("weeks", Amount.Of(notice.WeeksLeft))])),
            { Client: { } client } => ("faction-marks/" + client.Faction, client.Name),
            _ => ("quest-and-route/company-s-own-work", Line.Of("board/company-work")),
        };
        float text = Math.Min(250, Words.WidthOf(Kit.Book.Say(says), TextSize.Plain, Weight.Bold) + 4), from = (Whole.X - text - 38) / 2;
        _inside.AddChild(new Icon(Kit, icon, null) { CustomMinimumSize = Vector2.Zero, Position = new(from, 15), Size = new(32, 32) });
        _inside.AddChild(new Words(Kit, says, TextSize.Plain, Weight.Bold) { GivesWay = true, Position = new(from + 38, 15), Size = new(text, 32) });
    }

    private void Level(QuestNotice notice)
    {
        const float Skull = 24, High = 34;
        string level = Kit.Book.Say(new Line("board/level", [new("level", Amount.Of(notice.Level))]));
        float text = Words.WidthOf(level, TextSize.Plain, Weight.Bold) + 4, wide = notice.Skulls * (Skull + 2) + text + 24;
        Plate plate = new(Colours.Rarity(Math.Min(5, notice.Skulls + 1)).Darkened(.15f)) { Position = new(Edge + 7, PictureTop + 7), Size = new(wide, High) };
        for (int skull = 0; skull < notice.Skulls; skull++) plate.AddChild(new Icon(Kit, "quest-and-route/difficulty", null) { CustomMinimumSize = Vector2.Zero, Position = new(9 + skull * (Skull + 2), 5), Size = new(Skull, Skull) });
        plate.AddChild(new Words(level, TextSize.Plain, Weight.Bold) { Ink = Colours.Card, Position = new(14 + notice.Skulls * (Skull + 2), 0), Size = new(text, High) });
        _inside.AddChild(plate);
        float seats = notice.Size * 26 + 12;
        _inside.AddChild(new Seats(notice.Size, notice.Squad.Count) { Position = new(Whole.X - Edge - 7 - seats, PictureTop + 7), Size = new(seats, High) });
    }

    /// <summary>What lies on it for some weeks, on the picture's lower left corner.</summary>
    private void Conditions(QuestNotice notice)
    {
        foreach ((int number, ConditionOnNotice on) in notice.Conditions.AsEnumerable().Index())
        {
            Plate plate = new(Colours.Plate) { Position = new(Edge + 7 + number * 48, PictureTop + PictureHigh - 50), Size = new(43, 43) };
            plate.AddChild(new Icon(Kit, People.Signs.Of(on.What), on.About) { CustomMinimumSize = Vector2.Zero, Position = new(4, 4), Size = new(35, 35) });
            _inside.AddChild(plate);
        }
    }

    private void Foes(QuestNotice notice, float down)
    {
        float at = Edge;
        if (notice.Enemy.WeakTo is { } weak) Kind(weak, isGood: true);
        if (notice.Enemy.Resists is { } resists) Kind(resists, isGood: false);
        foreach (Named<Fight.FoeMod> mod in notice.Mods.AsEnumerable())
        {
            _inside.AddChild(new Icon(Kit, "quest-and-elite-mods/" + mod.Key, mod.Name) { CustomMinimumSize = Vector2.Zero, Position = new(at, down), Size = new(34, 34) });
            at += 40;
        }

        void Kind(Named<Units.DamageKind> kind, bool isGood)
        {
            Line says = new(isGood ? "board/weak" : "board/resists", [new("enemy", notice.Enemy.Name), new("kind", kind.Name)]);
            _inside.AddChild(new Icon(Kit, "damage-types/" + kind.Key, says) { CustomMinimumSize = Vector2.Zero, Position = new(at, down), Size = new(34, 34) });
            _inside.AddChild(new UpOrDown(isGood) { Position = new(at + 34, down + 11), Size = new(14, 14) });
            at += 58;
        }
    }

    private void Rewards(QuestNotice notice, float down)
    {
        _inside.AddChild(new Icon(Kit, "company-numbers/gold", null) { CustomMinimumSize = Vector2.Zero, Position = new(Edge, down + 22), Size = new(40, 40) });
        _inside.AddChild(new Words(Numbers.Rounded(notice.Gold), TextSize.Strong, Weight.Heavy) { GivesWay = true, Position = new(Edge + 46, down + 24), Size = new(74, 36) });
        foreach ((int number, LootView loot) in notice.Loot.Take(3).Index().Reverse())
            _inside.AddChild(new PrizeTile(Kit, loot) { Position = new(Whole.X - Edge - (Math.Min(3, notice.Loot.Count) - number) * (PrizeTile.Wide + 6) + 6, down) });
    }

    internal static string Percent(Share share) => $"{Rounding.Divide(share.Parts * 100L, Share.Whole)}%";

    private static StyleBoxFlat Round(Color ground, Color rim, int edge, int round)
    {
        StyleBoxFlat look = new() { BgColor = ground, BorderColor = rim, AntiAliasing = true, ShadowColor = Colours.Shadow, ShadowSize = edge > 0 ? 8 : 0, ShadowOffset = new(0, 4) };
        look.SetBorderWidthAll(edge);
        look.SetCornerRadiusAll(round);
        return look;
    }
}
