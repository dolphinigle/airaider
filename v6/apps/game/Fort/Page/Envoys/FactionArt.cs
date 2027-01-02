using Misfits.Core;
using Misfits.Factions;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Envoys;

/// <summary>What every picture of a faction is called. Those drawn for it alone go by the last word of its name: "jarldom".</summary>
internal static class FactionArt
{
    /// <summary>One sheet with all nine on their post; <see cref="Places"/> says where each hangs.</summary>
    public const string Hung = "factions/pennants/hung", Places = "places/factions/pennants", Mouths = "places/factions/mouths", Middles = "places/factions/middle";

    public static string Short(Key<Faction> faction) => faction.Name[(faction.Name.LastIndexOf('-') + 1)..];
    public static string Open(Key<Faction> faction) => $"factions/pennants/{faction}-open";
    public static string Home(Key<Faction> faction) => $"factions/homes/{faction}";
    public static string Woodcut(Key<Faction> faction) => $"paper/factions/{Short(faction)}";
    public static string Wagon(Key<Faction> faction) => $"icons/embassy-empty-and-winter-tiles/embassy-wagons-{Short(faction)}";

    /// <summary>Woodcuts, without "icons/" before them.</summary>
    public static string Seal(Key<Faction> faction) => $"factions/{faction}";
    public static string Sign(Key<RelationKind> kind) => "factions/" + kind.Name switch { "spy-alliance" => "intelligence-alliance", var name => name };
    public static string Sign(StepBrings brings) => brings switch
    {
        StepBrings.Quests => "menus-and-layers/quests",
        StepBrings.Somebody => "prizes-and-items/recruit",
        StepBrings.Gift => "company-numbers/next-prize",
        _ => "prizes-and-items/blueprint",
    };
}
