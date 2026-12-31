using Misfits.Core;

namespace Misfits.Relations;

/// <summary>Who feels what for whom, and who is family.</summary>
public sealed class RelationsModule : Module
{
    public override void Add(Registry to)
    {
        to.Content<TraitInLove>("relations/traits");
        to.Check<TraitInLove>((reading, row) => reading.Defs<TraitInLove>().Count(other => other.Trait == row.Trait) > 1 ? [$"another row says what {row.Trait} does."] : []);
    }
}
