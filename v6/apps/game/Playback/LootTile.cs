using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>A prize of the quest as a small card with its rarity, its stars or its number: pale while it is at stake, an empty place before that, torn and grey when it is lost (pictures midquest-1, 9 and 11).</summary>
internal sealed partial class LootTile : Control
{
    public static readonly Vector2 Whole = new(124, 145);
    private const float Torn = 8;
    private readonly Star _rarity;
    private readonly string _below;
    private readonly Half _left, _right;

    public LootTile(KitTools kit, LootView loot)
    {
        _rarity = loot.Rarity is { } rarity ? Star.Of(LootSigns.StarsOf(rarity)) : Star.Lowest;
        _below = loot.HowMuch is { } amount ? Kit.Numbers.Rounded(amount) : loot.Star is { } star ? new string('★', star.Whole) + (star.Halves % 2 == 1 ? "½" : "") : "";
        (Size, CustomMinimumSize, PivotOffset, MouseFilter) = (Whole, Whole, Whole / 2, MouseFilterEnum.Pass);
        Tip tip = new(loot.Name);
        MouseEntered += () => kit.Tips.Show(kit, tip, this);
        MouseExited += () => kit.Tips.Hide(this);
        TreeExiting += () => kit.Tips.Hide(this);
        AddChild(_left = new(this, kit, loot, isLeft: true));
        AddChild(_right = new(this, kit, loot, isLeft: false));
    }

    public PrizeStands Stands
    {
        set
        {
            bool isLost = value == PrizeStands.Lost;
            _isEmpty = value == PrizeStands.Ahead;
            Modulate = value == PrizeStands.AtStake ? new(.62f, .62f, .66f) : Colors.White;
            foreach (Half half in new[] { _left, _right }) (half.Material, half.Visible) = (isLost ? Colours.Locked : null, !_isEmpty);
            (_left.Position, _left.Rotation) = isLost ? (new Vector2(-Torn, 2), -.06f) : (Vector2.Zero, 0f);
            (_right.Position, _right.Rotation) = isLost ? (new Vector2(Torn, 4), .07f) : (Vector2.Zero, 0f);
            IsShining = value == PrizeStands.Won;
        }
    }

    private bool IsShining { get; set { field = value; QueueRedraw(); } }
    private bool _isEmpty = true;

    public override void _Draw()
    {
        if (_isEmpty)
        {
            StyleBoxFlat place = new() { BgColor = new("#211a24"), BorderColor = new("#5b4a44"), AntiAliasing = true };
            place.SetBorderWidthAll(3);
            place.SetCornerRadiusAll(12);
            DrawStyleBox(place, new(Vector2.Zero, Size));
        }
        if (!IsShining) return;
        StyleBoxFlat glow = new() { BgColor = Colors.Transparent, ShadowColor = Colours.Lit with { A = .55f }, ShadowSize = 9 };
        glow.SetCornerRadiusAll(12);
        DrawStyleBox(glow, new(Vector2.Zero, Size));
    }

    /// <summary>One side of it, as if somebody tore it down the middle.</summary>
    private sealed partial class Half : Control
    {
        private readonly LootTile _of;
        private readonly Face _face;

        public Half(LootTile of, KitTools kit, LootView loot, bool isLeft)
        {
            (_of, Size, MouseFilter, ClipContents, UseParentMaterial) = (of, Whole, MouseFilterEnum.Ignore, false, false);
            Control window = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Ignore, UseParentMaterial = true, Position = new(isLeft ? -6 : Whole.X / 2, -6), Size = new(Whole.X / 2 + 6, Whole.Y + 12) };
            AddChild(window);
            window.AddChild(_face = new(_of) { Position = -window.Position, Size = Whole, MouseFilter = MouseFilterEnum.Ignore, UseParentMaterial = true });
            _face.AddChild(new Icon(kit, LootSigns.Of(loot), null) { CustomMinimumSize = Vector2.Zero, Position = new(18, 12), Size = new(Whole.X - 36, Whole.X - 36), UseParentMaterial = true });
        }
    }

    private sealed partial class Face(LootTile of) : Control
    {
        private static readonly Color Gold = new("#f2a91e");

        public override void _Draw()
        {
            StyleBoxFlat paper = new() { BgColor = Colours.Card, AntiAliasing = true };
            paper.SetCornerRadiusAll(12);
            DrawStyleBox(paper, new(Vector2.Zero, Size));
            RarityRim.Draw(this, new(Vector2.Zero, Size), of._rarity, 5, 12);
            Font font = Type.Of(Weight.Heavy);
            bool isStars = of._below.StartsWith('★');
            DrawStringOutline(font, new(6, Size.Y - 16), of._below, HorizontalAlignment.Center, Size.X - 12, (int)TextSize.Strong, 5, isStars ? Colours.Ink : Colours.Card);
            DrawString(font, new(6, Size.Y - 16), of._below, HorizontalAlignment.Center, Size.X - 12, (int)TextSize.Strong, isStars ? Gold : Colours.Ink);
        }
    }
}
