using Misfits.Core;

namespace Misfits.Captives;

/// <summary>Captives in the pens, and what becomes of them.</summary>
public sealed class CaptivesModule : Module
{
    public override void Add(Registry to)
    {
        to.Content<RecoveryTime>("captives/recovery");
        to.Content<TraitInRecovery>("captives/traits");
        ContentRules.Add(to);
    }
}
