using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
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
    private readonly Star? _star;
    private readonly Half _left, _right;
    private readonly Ornament _place;

    public LootTile(KitTools kit, LootView loot)
    {
        _rarity = loot.Rarity is { } rarity ? Star.Of(LootSigns.StarsOf(rarity)) : Star.Lowest;
        (_below, _star) = loot.HowMuch is { } amount ? (Kit.Numbers.Rounded(amount), null) : ("", loot.Star);
        (Size, CustomMinimumSize, PivotOffset, MouseFilter) = (Whole, Whole, Whole / 2, MouseFilterEnum.Pass);
        Tip tip = new(loot.Name);
        MouseEntered += () => kit.Tips.Show(kit, tip, this);
        MouseExited += () => kit.Tips.Hide(this);
        TreeExiting += () => kit.Tips.Hide(this);
        AddChild(_place = new(kit, "place") { Size = Whole });
        AddChild(_left = new(this, kit, loot, isLeft: true));
        AddChild(_right = new(this, kit, loot, isLeft: false));
    }

    public PrizeStands Stands
    {
        set
        {
            bool isLost = value == PrizeStands.Lost;
            if (value == PrizeStands.Won && _stands is (PrizeStands.Ahead or PrizeStands.AtStake)) Jolts.Land(this);
            _stands = value;
            (_isEmpty, _place.Visible) = (value == PrizeStands.Ahead, value == PrizeStands.Ahead);
            Modulate = value == PrizeStands.AtStake ? new(.62f, .62f, .66f) : Colors.White;
            foreach (Half half in new[] { _left, _right }) (half.Material, half.Visible) = (isLost ? Colours.Locked : null, !_isEmpty);
            (_left.Position, _left.Rotation) = isLost ? (new Vector2(-Torn, 2), -.06f) : (Vector2.Zero, 0f);
            (_right.Position, _right.Rotation) = isLost ? (new Vector2(Torn, 4), .07f) : (Vector2.Zero, 0f);
            IsShining = value == PrizeStands.Won;
        }
    }

    private bool IsShining { get; set { field = value; QueueRedraw(); } }
    private bool _isEmpty = true;
    private PrizeStands _stands = PrizeStands.Won;

    public override void _Draw()
    {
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
            window.AddChild(_face = new(_of) { Position = -window.Position, Size = Whole, MouseFilter = MouseFilterEnum.Ignore, UseParentMaterial = true, TextureFilter = TextureFilterEnum.LinearWithMipmaps });
            _face.AddChild(new Icon(kit, LootSigns.Of(loot), null) { CustomMinimumSize = Vector2.Zero, Position = new(18, 12), Size = new(Whole.X - 36, Whole.X - 36), UseParentMaterial = true });
        }
    }

    private sealed partial class Face(LootTile of) : Control
    {
        public override void _Draw()
        {
            RarityRim.Draw(this, new(Vector2.Zero, Size), of._rarity);
            if (of._star is { } star)
            {
                float size = Math.Min(24, (Size.X - 20) / Stars.Wide(star, 1));
                Stars.Draw(this, new((Size.X - Stars.Wide(star, size)) / 2, Size.Y - 14 - size), size, star);
                return;
            }
            Font font = Type.Of(Weight.Heavy);
            DrawStringOutline(font, new(6, Size.Y - 16), of._below, HorizontalAlignment.Center, Size.X - 12, (int)TextSize.Strong, 5, Colours.Card);
            DrawString(font, new(6, Size.Y - 16), of._below, HorizontalAlignment.Center, Size.X - 12, (int)TextSize.Strong, Colours.Ink);
        }
    }
}
