using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>What the mods of an attack change before the fight begins, for ours and for foes alike.</summary>
internal static class ModsBefore
{
    public static Unrounded HardenedBy(this Unrounded hit, Seq<Mod> mods) => Of<HitsHarder>(mods).Aggregate(hit, (all, part) => all * (Share.All + part.Size));

    public static Time SlowedBy(this Time cooldown, Seq<Mod> mods) => Of<TakesLonger>(mods).Aggregate(cooldown, (all, part) => all * (Share.All + part.Size));

    public static Share MoreCriticals(this Seq<Mod> mods) => new(Of<MoreCriticals>(mods).Sum(part => part.Size.Parts));

    private static IEnumerable<TPart> Of<TPart>(Seq<Mod> mods) where TPart : MovePart => mods.SelectMany(mod => mod.Does).OfType<TPart>();
}
