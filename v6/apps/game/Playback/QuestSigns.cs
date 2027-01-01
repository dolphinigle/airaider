using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>What lies on the whole quest, as round signs at the top left: what all its foes have, then the week's conditions (pictures midquest-1 and 14).</summary>
internal sealed partial class QuestSigns : Control
{
    private const float Round = 72, Apart = 12;

    public QuestSigns(KitTools kit, QuestShow show)
    {
        float at = 0;
        foreach (ModView mod in show.Mods.AsEnumerable()) Add(MoveSigns.OfMod(mod), new(mod.Name, mod.About));
        foreach (ConditionOnNotice on in show.Conditions.AsEnumerable()) Add(Signs.Of(on.What), new(on.Name, on.About));
        (Size, MouseFilter) = (new(at, Round), MouseFilterEnum.Ignore);
        if (at > 0) AddChild(new Ornament(kit, "divider") { Position = new(at - 2, -4), Size = new(8, Round + 8) });

        void Add(string icon, Tip tip)
        {
            AddChild(new Sign(kit, icon, tip) { Position = new(at, 0) });
            at += Round + Apart;
        }
    }

    private sealed partial class Sign : Control
    {
        public Sign(KitTools kit, string icon, Tip tip)
        {
            (Size, MouseFilter) = (new(Round, Round), MouseFilterEnum.Pass);
            AddChild(new Ornament(kit, "round") { Size = Size });
            AddChild(new Icon(kit, icon, null) { Material = Colours.Edged, CustomMinimumSize = Vector2.Zero, Position = new(12, 12), Size = new(Round - 24, Round - 24) });
            MouseEntered += () => kit.Tips.Show(kit, tip, this);
            MouseExited += () => kit.Tips.Hide(this);
            TreeExiting += () => kit.Tips.Hide(this);
        }
    }
}
