using Misfits.Core;

namespace Misfits.Factions;

/// <summary>The nine factions: how they feel about us, what they ask and give, how they stand to each other.</summary>
public sealed class FactionsModule : Module
{
    public override void Add(Registry to)
    {
        to.Content<Faction>("factions/factions");
        to.Content<Envoy>("factions/envoys");
        to.Content<EnvoyVoice>("factions/envoy-voices");
        ContentRules.Add(to);
    }
}
