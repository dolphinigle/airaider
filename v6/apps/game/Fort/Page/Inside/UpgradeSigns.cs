using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The icon of an upgrade. What makes or takes a good has that good's; the others have their own.</summary>
internal static class UpgradeSigns
{
    private const string Own = "upgrades-of-their-own/", Battle = "battle-items/";

    /// <summary>Those that aren't called as their icon is.</summary>
    private static readonly Dictionary<string, string> Named = new()
    {
        ["acid-weapon-coating"] = Battle + "corrosive-coating",
        ["blessing-bowl"] = Battle + "vigil-charm",
        ["bomb-bins"] = Battle + "shrapnel-bomb",
        ["chilling-elixirs"] = Battle + "chilling-elixir",
        ["climbing-ropes"] = Battle + "climbing-rope",
        ["healing-draughts"] = Battle + "healing-draught",
        ["map-shelf"] = Battle + "map",
        ["padded-jackets"] = Battle + "padded-jack",
        ["scroll-rack"] = Battle + "fire-ward-scroll",
        ["smelling-salts"] = Battle + "smelling-salts",
        ["smoke-bombs"] = Battle + "blinding-smoke",
        ["turn-undead-scrolls"] = Battle + "turn-undead-scroll",
        ["weapon-coating-jars"] = Battle + "venom-coating",
        ["region-map"] = Own + "medium-quests",
        ["danger-map"] = Own + "hard-quests",
        ["nightmare-map"] = Own + "nightmare-quests",
        ["scout-reports"] = Own + "reward-targeting",
        ["informants-letters"] = Own + "strong-lean",
        ["spymaster-s-desk"] = Own + "super-lean",
        ["captain-s-orders"] = Own + "do-not-drop",
        ["mercs-wanted-sign"] = Own + "wanted-notice",
        ["races-wanted-notice"] = Own + "kin-notice",
        ["sketched-notice"] = Own + "sharp-notice",
        ["painted-notice"] = Own + "exact-notice",
        ["captive-order-book"] = Own + "wanted-notice",
        ["catch-list"] = Own + "kin-notice",
        ["captive-sketches"] = Own + "sharp-notice",
        ["traffickers-map"] = Own + "exact-notice",
        ["captive-buyers-board"] = Own + "second-offer",
        ["second-notice-board"] = Own + "second-request",
        ["hundred-lock-vault"] = Own + "guild-vaults",
        ["relic-combining-bench"] = "menus-and-layers/relics",
        ["patrol-lanterns"] = Own + "night-patrols",
        ["thralls-welcome"] = "quest-and-route/thralls-welcome",
        ["t5"] = Own + "tier-5",
    };

    /// <summary>What mercs wish for themselves, by tier.</summary>
    public static string Comforts(int tier) => Own + tier switch { 2 => "own-comforts", 3 => "fine-own-comforts", _ => "lavish-own-comforts" };

    /// <summary>Its picture at this place: the icon or, where the flag itself is the thing, the company's own.</summary>
    public static Control PictureOf(KitTools kit, UpgradeView upgrade, Key<BuildingKind> building, Rect2 place, bool isGrey = false)
    {
        if (upgrade.Flag is not { } flag) return new Icon(kit, Of(upgrade, building), null) { CustomMinimumSize = Vector2.Zero, Position = place.Position, Size = place.Size, IsGrey = isGrey };
        const float Tall = 2 / 3f;
        float wide = place.Size.X;
        return new FlagCloth(kit.Pictures, flag, new(place.Position + new Vector2(0, (place.Size.Y - wide * Tall) / 2), wide, IsHanging: false, 0)) { SelfModulate = isGrey ? new(1, 1, 1, .5f) : Colors.White };
    }

    public static string Of(UpgradeView upgrade, Key<BuildingKind> building) => upgrade switch
    {
        { Good: { } good } => "goods/" + good.Key,
        { Sort: UpgradeSort.Seat } => "states-of-things-and-buildings/worker-s-place",
        { Sort: UpgradeSort.Auto } => "buttons/auto",
        { Sort: UpgradeSort.GoldLevel } => Signs.Numbers + "gold",
        { Sort: UpgradeSort.Room } => Own + "another-" + building,
        { Sort: UpgradeSort.Supplies, Kind: { } kind } => Own + (kind.Name.EndsWith('4') ? "lavish-supplies" : "fine-supplies"),
        { Kind: { } kind } when kind.Name[(kind.Name.IndexOf('/') + 1)..] is var name => Named.GetValueOrDefault(name, Own + name),
        _ => Signs.Of(building),
    };
}
