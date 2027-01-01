using Godot;
using Misfits.Finds;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;
using Misfits.Views;

namespace Misfits.Game.Fortune;

/// <summary>What is known of the pictures of the covers: assets v6/covers, set.json.</summary>
/// <param name="Person">How high a grown person is on each, in its own pixels: "melee-caged".</param>
/// <param name="Seat">How high what somebody sits on is, where the person is 1.</param>
/// <param name="Size">Width and height of each picture: "cut/melee-3-caged.webp".</param>
internal sealed record CoverSizes(Dictionary<string, float> Person, Dictionary<string, float> Seat, Dictionary<string, float[]> Size);

/// <summary>Which picture covers a find, and how large it stands there.</summary>
internal static class Covers
{
    /// <summary>A covered relic is so much smaller than a person, a chest so wide.</summary>
    private const float Relic = .66f, Chest = .62f;
    /// <summary>One star is two stars' picture with a grey hem: what has no hem is only there from two on.</summary>
    private const int FirstWithoutHem = 2;

    /// <summary>A half star wears the cover of the whole star under it.</summary>
    public static int StarOf(FindView find) => Math.Max(1, find.Star.Whole);

    public static string KindOf(FindView find) => find.Kind == FindKind.Relic ? "relics" : find.Cover.Of ?? "plain";

    public static string VersionOf(FindView find) => (find.Kind, find.Cover.IsSecond) switch
    {
        (FindKind.Recruit, false) => "standing",
        (FindKind.Recruit, true) => "sitting",
        (FindKind.Captive, false) => "caged",
        (FindKind.Captive, true) => "tied",
        (_, false) => "wrapped",
        _ => "veiled",
    };

    public static string PictureOf(FindView find)
    {
        if (find.Kind == FindKind.Chest) return ChestOf(find, isOpen: false);
        bool hasHem = find is not { Kind: FindKind.Relic, Cover.IsSecond: true };
        return $"covers/cut/{KindOf(find)}-{(hasHem ? StarOf(find) : Math.Max(FirstWithoutHem, StarOf(find)))}-{VersionOf(find)}";
    }

    public static string ChestOf(FindView find, bool isOpen) => $"chests/{StarOf(find)}-{find.Chest}-{(isOpen ? "open" : "closed")}";

    /// <summary>How much of its height one sees: over a shut chest there is the room that its open lid needs.</summary>
    public static float SeenOf(FindView find) => find.Kind == FindKind.Chest ? .74f : 1;

    /// <param name="person">So high a grown person would stand there.</param>
    public static Vector2 SizeOf(KitTools kit, FindView find, float person)
    {
        if (find.Kind == FindKind.Chest)
        {
            using Picture chest = kit.Pictures.Show(ChestOf(find, isOpen: false), 1);
            return new Vector2(1, (float)chest.Size.Y / chest.Size.X) * (person * Chest);
        }
        CoverSizes sizes = kit.Tables.Read<CoverSizes>("places/covers/set");
        float[] size = sizes.Size[PictureOf(find)["covers/".Length..] + ".webp"];
        Vector2 whole = new(size[0], size[1]);
        return whole * (find.Kind == FindKind.Relic ? person * Relic / whole.Y : person / sizes.Person[$"{KindOf(find)}-{VersionOf(find)}"]);
    }
}
