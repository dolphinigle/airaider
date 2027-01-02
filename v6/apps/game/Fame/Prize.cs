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

/// <summary>What a step of the Prestige ladder gives, on the loot card: it says its name under the pointer, and whoever or whatever comes unopened stands there under its cover.</summary>
internal sealed partial class Prize : Control
{
    public static readonly Vector2 Small = new(94, 124), Large = new(200, 262);
    private readonly KitTools _kit;
    private readonly Tip _tip;

    private Prize(KitTools kit, Vector2 size, Gain gain, Tip tip)
    {
        (_kit, _tip, Size, CustomMinimumSize, PivotOffset) = (kit, tip, size, size, size / 2);
        AddChild(new LootCard(kit, gain, size));
        MouseEntered += () => Under(true);
        MouseExited += () => Under(false);
    }

    public static Prize Of(KitTools kit, LootView loot, Vector2 size, Line? when = null, bool isPast = false, bool isFar = false)
    {
        Tip tip = new(loot.Name) { Rows = when is { } comes ? [new(comes)] : [] };
        return new(kit, size, LootSigns.GainOf(loot) with { Sign = PictureOf(loot) }, tip) { IsPast = isPast, IsFar = isFar };
    }

    /// <summary>What there is from now on. Under the pointer a group names all its buildings.</summary>
    public static Prize Opens(KitTools kit, OpenedView opens, Vector2 size, bool isPast = false, bool isFar = false) =>
        new(kit, size, GainOf(opens), new(opens.Says) { Rows = opens.All.Select(one => new TipRow(one)).ToSeq() }) { IsPast = isPast, IsFar = isFar };

    public static Gain GainOf(OpenedView opens) => new("icons/" + SignOf(opens), opens.Says, Colours.Gilt, HowMuch: null, Star: null);

    private static string SignOf(OpenedView opens) => opens switch
    {
        { Building: { } building } => Signs.Of(building),
        { Group: { } group } => "parts-of-the-build-menu-and-tabs/" + group switch
        {
            BuildingGroup.Prestige => "prestige-buildings",
            BuildingGroup.Gatherers => "gatherers",
            BuildingGroup.Workshops => "workshops",
            BuildingGroup.Morale => "morale-buildings",
            BuildingGroup.Captives => "captive-buildings",
            _ => "quest-buildings",
        },
        _ => "bonds/lovers",
    };

    /// <summary>It was given: it has its tick.</summary>
    public bool IsPast { private get; init; }
    /// <summary>It is still far off.</summary>
    public bool IsFar { init => Modulate = value ? new(.72f, .68f, .7f) : Colors.White; }

    public override void _Ready()
    {
        // Over its picture, and half out of the card.
        if (IsPast) AddChild(new Given { Position = new(Size.X - 27, -7), Size = new(34, 34) });
    }

    public override void _ExitTree() => _kit.Tips.Hide(this);

    // Where cards lie on each other, the one under the pointer comes up.
    private void Under(bool isUnder)
    {
        (ZIndex, Scale) = isUnder ? (1, Vector2.One * 1.06f) : (0, Vector2.One);
        if (isUnder) _kit.Tips.Show(_kit, _tip, this);
        else _kit.Tips.Hide(this);
    }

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
