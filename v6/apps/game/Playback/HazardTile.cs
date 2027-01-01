using System.Diagnostics;
using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;

namespace Misfits.Game.Playback;

/// <summary>What will happen to them, or won't, where else the prize lies: its sign, and its words under the pointer. When it happens it burns red (picture midquest-10).</summary>
internal sealed partial class HazardTile : Control
{
    private static readonly Color Burns = new("#ff3b2e");

    public HazardTile(KitTools kit, Holds hazard)
    {
        (Size, MouseFilter) = (new(122, 122), MouseFilterEnum.Pass);
        (string sign, Line says) = LooksOf(hazard);
        AddChild(new Icon(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(20, 20), Size = new(82, 82) });
        MouseEntered += () => kit.Tips.Show(kit, new Tip(says), this);
        MouseExited += () => kit.Tips.Hide(this);
        TreeExiting += () => kit.Tips.Hide(this);
    }

    public bool Happens { private get; set { field = value; QueueRedraw(); } }

    public override void _Draw()
    {
        StyleBoxFlat plate = new() { BgColor = Happens ? new("#4a1416") : Colours.Card with { A = .9f }, BorderColor = Happens ? Burns : new("#a9763f"), AntiAliasing = true, ShadowColor = Happens ? Burns with { A = .6f } : Colors.Transparent, ShadowSize = Happens ? 14 : 0 };
        plate.SetBorderWidthAll(4);
        plate.SetCornerRadiusAll(14);
        DrawStyleBox(plate, new(Vector2.Zero, Size));
    }

    private static (string Sign, Line Says) LooksOf(Holds hazard) => hazard switch
    {
        Holds.Healing => ("quest-and-route/heals", Line.Of("playback/hazard/healing")),
        Holds.Strength => ("marks-in-a-fight/strengthened", Line.Of("playback/hazard/strength")),
        Holds.Gate => ("quest-and-route/fails-the-quest", Line.Of("playback/hazard/gate")),
        Holds.Wound => ("quest-and-route/injury-chance", Line.Of("playback/hazard/wound")),
        Holds.Hurt => ("quest-and-route/wounds", Line.Of("playback/hazard/hurt")),
        Holds.Weakness => ("marks-in-a-fight/weakened", Line.Of("playback/hazard/weakness")),
        _ => throw new UnreachableException($"Nobody says what {hazard} looks like."),
    };
}
