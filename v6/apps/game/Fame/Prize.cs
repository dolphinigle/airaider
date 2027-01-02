using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Fame;

/// <summary>What a step of the Prestige ladder gives, on the card of its rarity: its picture, its stars, and where the card is large its name. Whoever or whatever comes unopened stands there under its cover.</summary>
internal sealed partial class Prize : Control
{
    public static readonly Vector2 Small = new(94, 124), Large = new(200, 262);
    private const float NamedFrom = 150, NameHigh = 54;
    private readonly KitTools _kit;
    private readonly Star _card;
    private readonly Tip _tip;
    /// <summary>Printed below the picture: its name on a large card, and how much of it there is.</summary>
    private readonly string _name, _much;
    private readonly Rect2 _below;

    private Prize(KitTools kit, Vector2 size, Star card, string picture, Tip tip, Line name, Star? star, string much)
    {
        (_kit, _card, _tip, Size, CustomMinimumSize, PivotOffset, TextureFilter) = (kit, card, tip, size, size, size / 2, TextureFilterEnum.LinearWithMipmaps);
        float rim = MathF.Round(size.X * RarityRim.Frame) + 2, footHigh = size.Y * .17f, nameHigh = size.X < NamedFrom ? 0 : NameHigh;
        Rect2 room = new(rim + 4, rim + 4, size.X - 2 * rim - 8, size.Y - 2 * rim - footHigh - nameHigh - 8);
        AddChild(new PictureBox(kit, picture) { Position = room.Position, Size = room.Size });
        (_name, _much, _below) = (nameHigh > 0 ? kit.Book.Say(name) : "", much, new(rim + 2, room.End.Y, size.X - 2 * rim - 4, nameHigh + footHigh));
        if (star is { } its) AddChild(new StarRow(its) { IsCentred = true, Position = new(rim, size.Y - rim - footHigh), Size = new(size.X - 2 * rim, footHigh - 2) });
        MouseEntered += () => Under(true);
        MouseExited += () => Under(false);
    }

    public static Prize Of(KitTools kit, LootView loot, Vector2 size, Line? when = null, bool isPast = false, bool isFar = false)
    {
        Tip tip = new(loot.Name) { Rows = when is { } comes ? [new(comes)] : [] };
        return new(kit, size, CardOf(loot), PictureOf(loot), tip, loot.Name, loot.Star, loot is { Star: null, HowMuch: { } much } ? Numbers.Change(much) : "") { IsPast = isPast, IsFar = isFar };
    }

    /// <summary>What can be built from now on: one building by its sign, several as their number.</summary>
    public static Prize Opens(KitTools kit, Seq<Named<BuildingKind>> buildings, Vector2 size, bool isPast = false, bool isFar = false)
    {
        bool isOne = buildings.Count == 1;
        Line name = isOne ? Line.Of("prestige/opens-one", ("building", buildings[0].Name)) : Line.Of("prestige/opens-many", ("many", Amount.Of(buildings.Count)));
        return new(kit, size, Star.Lowest, "icons/" + (isOne ? Signs.Of(buildings[0].Key) : "menus-and-layers/build"), new(name) { Rows = isOne ? [] : buildings.Select(one => new TipRow(one.Name)).ToSeq() }, name, star: null, isOne ? "" : $"× {buildings.Count}") { IsPast = isPast, IsFar = isFar };
    }

    /// <summary>It was given: it has its tick.</summary>
    public bool IsPast { private get; init; }
    /// <summary>It is still far off.</summary>
    public bool IsFar { init => Modulate = value ? new(.72f, .68f, .7f) : Colors.White; }

    public override void _Ready()
    {
        // Over its picture, and half out of the card.
        if (IsPast) AddChild(new Given { Position = new(Size.X - 27, -7), Size = new(34, 34) });
    }

    public override void _Draw()
    {
        RarityRim.Draw(this, new(Vector2.Zero, Size), _card);
        bool isLarge = _name.Length > 0;
        if (isLarge) Print(_name, new(_below.Position, _below.Size.X, NameHigh), TextSize.Plain, lines: 2);
        if (_much.Length > 0) Print(_much, new(_below.Position + new Vector2(0, isLarge ? NameHigh : 0), _below.Size.X, _below.Size.Y - (isLarge ? NameHigh : 0)), isLarge ? TextSize.Strong : TextSize.Small, lines: 1);
    }

    /// <summary>Dark with a light edge, as on every printed card: its ground may have any colour.</summary>
    private void Print(string says, Rect2 within, TextSize size, int lines)
    {
        Font font = Kit.Type.Of(Weight.Heavy);
        float high = font.GetMultilineStringSize(says, HorizontalAlignment.Center, within.Size.X, (int)size, lines).Y;
        Vector2 at = within.Position + new Vector2(0, Math.Max(0, (within.Size.Y - high) / 2) + font.GetAscent((int)size));
        DrawMultilineStringOutline(font, at, says, HorizontalAlignment.Center, within.Size.X, (int)size, lines, 6, Colours.Card);
        DrawMultilineString(font, at, says, HorizontalAlignment.Center, within.Size.X, (int)size, lines, Colours.Ink);
    }

    public override void _ExitTree() => _kit.Tips.Hide(this);

    // Where cards lie on each other, the one under the pointer comes up.
    private void Under(bool isUnder)
    {
        (ZIndex, Scale) = isUnder ? (1, Vector2.One * 1.06f) : (0, Vector2.One);
        if (isUnder) _kit.Tips.Show(_kit, _tip, this);
        else _kit.Tips.Hide(this);
    }

    /// <summary>The printed card of its rarity; "epic-plus" has the striped one.</summary>
    private static Star CardOf(LootView loot) => loot.Rarity is not { } rarity ? Star.Highest : new(Star.Of(LootSigns.StarsOf(rarity)).Halves + (rarity.Name.Contains('-') ? 1 : 0));

    private static string PictureOf(LootView loot)
    {
        int star = Math.Clamp(loot.Star?.Whole ?? 1, 1, 5);
        return loot.Kind switch
        {
            LootKind.Recruit => $"covers/cut/plain-{star}-standing",
            LootKind.Captive => $"covers/cut/plain-{star}-caged",
            LootKind.Relic => $"covers/cut/relics-{star}-wrapped",
            LootKind.Chest => $"chests/{star}-1-closed",
            _ => "icons/" + LootSigns.Of(loot),
        };
    }

    private sealed partial class Given : Control
    {
        public Given() => MouseFilter = MouseFilterEnum.Ignore;

        public override void _Draw()
        {
            DrawCircle(Size / 2, Size.X / 2, Colours.Good, antialiased: true);
            DrawArc(Size / 2, Size.X / 2 - 1, 0, MathF.Tau, 32, Colours.Card, 2.5f, antialiased: true);
            Drawn.Of("tick").Stamp(this, new Rect2(Vector2.Zero, Size).Grow(-7), Colours.Card);
        }
    }
}
