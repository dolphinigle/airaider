using Misfits.Core;
using Misfits.Game.Kit.Layers;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Toggles;

/// <summary>What a toggle says under the pointer, in its room and on its building's page alike: its good, and how it stands (D-1103 point 4376).</summary>
internal static class ToggleTip
{
    public static Tip Of(ToggleView toggle) => new(toggle.Good.Name, toggle.State switch
    {
        ToggleState.On => Line.Of("fort-page/inside/toggle-on"),
        ToggleState.Off => Line.Of("fort-page/inside/toggle-off"),
        ToggleState.Out => Line.Of("fort-page/inside/toggle-out"),
        ToggleState.Resting => Line.Of("fort-page/toggles/rests"),
        ToggleState.Locked => Line.Of("fort/needs-tier", ("tier", Amount.Of(toggle.Tier))),
        _ => null,
    });
}
