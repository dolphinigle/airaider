using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>The dark strip along the bottom: the squad's cards, what is won, and how likely they win from here (picture midquest-1; its measures: v6-midquest-measures.md).</summary>
internal sealed partial class SquadStrip : Control
{
    /// <summary>So much of the page it covers; it melts into the scene over its upper edge.</summary>
    public const float High = 175, Melts = 34;
    private const float CardsFrom = 26, Each = 398, Down = 7, LootFrom = 614, LootWide = 272, RingFromRight = 98;
    private static readonly Color Ground = new("#17131f");
    private readonly KitTools _kit;
    private readonly Tally _tally;
    private readonly WordButton _goesOn;
    private readonly MercCard[] _cards;
    private readonly LootTile[] _prizes;
    private readonly Words _gold;
    private Amount _was;
    private readonly WinRing _ring;
    private readonly Control _right = new() { MouseFilter = MouseFilterEnum.Ignore };

    /// <summary>Whose card is there.</summary>
    /// <param name="at">On the screen.</param>
    public Id<Unit>? GoerAt(Vector2 at) => IsVisibleInTree() ? _cards.FirstOrDefault(card => card.GetGlobalRect().HasPoint(at))?.Who : null;

    public SquadStrip(KitTools kit, QuestShow show, Tally tally, Action goesOn)
    {
        _kit = kit;
        (_tally, MouseFilter) = (tally, MouseFilterEnum.Ignore);
        _cards = [.. show.Squad.Select(goer => new MercCard(kit, goer))];
        // Back to front from the left, as they stand on the stage.
        foreach ((int place, MercCard card) in _cards.Index())
        {
            card.Position = new(CardsFrom + (_cards.Length - 1 - place) * Each, Down);
            AddChild(card);
        }
        for (int card = 1; card <= _cards.Length; card++) AddChild(new Ornament(kit, "divider") { Position = new(CardsFrom + card * Each - 24, 10), Size = new(8, High - 24) });
        AddChild(_right);
        _right.AddChild(new Ornament(kit, "divider") { Position = new(-RingFromRight - 96, 10), Size = new(8, High - 24) });
        _right.AddChild(new Words(kit, Line.Of("playback/loot"), TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, Position = new(-LootFrom, 14), Size = new(118, 34) });
        _right.AddChild(new Icon(kit, "company-numbers/gold", null) { CustomMinimumSize = Vector2.Zero, Position = new(-LootFrom - 4, 56), Size = new(42, 42) });
        _right.AddChild(_gold = new("0", TextSize.Heading, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, Position = new(-LootFrom + 42, 54), Size = new(84, 46), PivotOffset = new(30, 23) });
        _prizes = [.. show.Prizes.Select(prize => new LootTile(kit, prize.Loot))];
        float scale = Math.Min(1, (LootWide + 12) / Math.Max(1, _prizes.Length) / (LootTile.Whole.X + 12));
        foreach ((int number, LootTile tile) in _prizes.Index())
        {
            tile.Scale = new(scale, scale);
            tile.Position = new Vector2(-LootFrom + 132 + number * (LootTile.Whole.X + 12) * scale, Down) - LootTile.Whole / 2 * (1 - scale);
            _right.AddChild(tile);
        }
        _right.AddChild(_ring = new(kit) { Position = new(-RingFromRight - 76, 6) });
        _right.AddChild(_goesOn = new(kit, Line.Of("playback/on"), goesOn, Deed.Plain, ButtonSize.Large) { Visible = false });
        _goesOn.Position = new(-_goesOn.CustomMinimumSize.X - 22, (High - _goesOn.CustomMinimumSize.Y) / 2);
        Resized += () => _right.Position = new(Size.X, 0);
        tally.Changed += Update;
        tally.Hurt += Hurt;
        TreeExiting += () =>
        {
            tally.Changed -= Update;
            tally.Hurt -= Hurt;
        };
        Update();
    }

    /// <summary>A paper slip over their card says what it is, and is gone after a while.</summary>
    private void Hurt(int place, WoundView wound)
    {
        const double Stays = 2.6, Goes = .4;
        WoundSlip slip = new(_kit, wound);
        AddChild(slip);
        slip.Position = _cards[place].Position + new Vector2((MercCard.Wide - slip.Size.X) / 2, -slip.Size.Y - 14);
        Tween gone = slip.CreateTween();
        gone.TweenProperty(slip, "modulate:a", 0, Goes).SetDelay(Stays);
        gone.TweenCallback(Callable.From(slip.QueueFree));
    }

    public override void _Draw() => DrawGround(this);

    /// <summary>Dark, and its upper edge melts into the picture.</summary>
    public static void DrawGround(Control on)
    {
        on.DrawTextureRect(Melting, new(0, -Melts, on.Size.X, Melts), false);
        on.DrawRect(new(Vector2.Zero, on.Size), Ground with { A = .96f });
    }

    /// <summary>Where something won flies to, on the stage.</summary>
    public static readonly Vector2 LootAt = new(BattleStage.Wide - LootFrom + 190, BattleStage.High - High / 2);

    private void Update()
    {
        foreach ((int place, MercCard card) in _cards.Index()) card.Show(_tally.Squad[place]);
        foreach ((int number, LootTile tile) in _prizes.Index()) tile.Stands = _tally.Prizes[number];
        string gold = Kit.Numbers.Rounded(_tally.Gold);
        if (_gold.Text != gold && _tally.Gold > _was) Jolts.Land(_gold);
        (_gold.Text, _was) = (gold, _tally.Gold);
        _ring.Chance = _tally.Chance;
        // The ring gives its place to the button once everything is won.
        (_ring.Visible, _goesOn.Visible) = (!_tally.IsComplete, _tally.IsComplete);
    }

    private static readonly GradientTexture2D Melting = new() { Width = 8, Height = 32, FillFrom = Vector2.Zero, FillTo = new(0, 1), Gradient = new() { Colors = [Ground with { A = 0 }, Ground with { A = .96f }], Offsets = [0, 1] } };
}
