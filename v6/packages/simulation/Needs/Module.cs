using Misfits.Core;

namespace Misfits.Needs;

/// <summary>What everybody uses up in a week, and what comes of it: Morale for mercs, Terror for thralls.</summary>
public sealed class NeedsModule : Module
{
    public override void Add(Registry to)
    {
        to.Says<Serves>();
        to.Says<OwnComforts>();
        to.Content<Need>("needs/needs");
        to.Content<NeedItem>("needs/items");
        to.Content<Comfort>("needs/comforts");
        to.Content<MoodKind>("needs/moods");
        ContentRules.Add(to);
    }
}
