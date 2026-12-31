using Misfits.Core;

namespace Misfits.Relics;

/// <summary>Things somebody carries that make them better at something.</summary>
public sealed class RelicsModule : Module
{
    public override void Add(Registry to)
    {
        to.Says<OpensRelics>();
        to.Says<CombinesRelics>();
        to.Content<RelicEffect>("relics/effects");
        to.Content<RelicTag>("relics/tags");
        to.Content<Relic>("relics/relics");
        ContentRules.Add(to);
    }
}
