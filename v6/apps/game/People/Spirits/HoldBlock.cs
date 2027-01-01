using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Spirits;

/// <summary>Control against Defiance, above the needs of the thralls: both numbers, the buildings that give Control, and how much of the Terror is left.</summary>
internal sealed partial class HoldBlock(KitTools kit, Action<Key<BuildingKind>> opens) : Control
{
    public const float High = 150;
    private CompanyHoldView? _shown;

    public void Show(CompanyHoldView hold)
    {
        if (hold == _shown) return;
        _shown = hold;
        foreach (Node old in GetChildren()) old.QueueFree();
        bool holds = hold.Control >= hold.Defiance;
        Put(new Icon(kit, "company-numbers/control", Line.Of("spirits/control")), new(0, 4, 64, 64));
        Put(new Words(Numbers.Rounded(hold.Control), TextSize.Key, Weight.Heavy) { Ink = holds ? Colours.High : Colours.Bad }, new(74, 0, 150, 72));
        Put(new Icon(kit, "company-numbers/defiance", Line.Of("spirits/defiance")), new(Size.X - 64, 4, 64, 64));
        Put(new Words(Numbers.Rounded(hold.Defiance), TextSize.Key, Weight.Heavy) { Align = HorizontalAlignment.Right }, new(Size.X - 224, 0, 150, 72));
        float step = (Size.X - 480) / Math.Max(1, hold.Parts.Count);
        foreach ((int at, HoldPart part) in hold.Parts.Index())
        {
            float x = 240 + at * step;
            SignButton place = SignButton.WithIcon(kit, Signs.Of(part.Building), part.Name, () => { if (part.Tier is not null) opens(part.Building); }, 56);
            place.Modulate = part.Tier is null ? new(1, 1, 1, .4f) : Colors.White;
            Put(place, new(x, 8, 56, 56));
            Put(new Words(Numbers.Rounded(part.Gives), TextSize.Heading, Weight.Heavy), new(x + 64, 8, step - 70, 56));
        }
        Put(new Ruler(Colours.Rarity(3)) { Full = hold.Share }, new(0, 84, Size.X - 130, 26));
        Put(new Words(Numbers.PartOf(hold.Share), TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Right, Ink = holds ? Colours.High : Colours.Bad }, new(Size.X - 124, 76, 124, 42));
        Put(new Words(kit, holds ? Line.Of("spirits/holds") : Line.Of("spirits/slips", ("share", hold.Share)), TextSize.Small, Weight.Bold) { Ink = holds ? Colours.Faint : Colours.Bad, GivesWay = true }, new(0, 114, Size.X, 28));
    }

    private void Put(Control part, Rect2 where)
    {
        AddChild(part);
        (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, where.Position, where.Size);
    }
}
