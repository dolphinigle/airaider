using Misfits.Core;

namespace Misfits.Work;

/// <summary>Who works where, and what comes of it: goods, Control, lighter wounds.</summary>
public sealed class WorkModule : Module
{
    public override void Add(Registry to)
    {
        to.Says<MakesGoods>();
        to.Says<GivesControl>();
        to.Says<Heals>();
        to.Content<Recipe>("work/recipes");
        ContentRules.Add(to);
    }
}
