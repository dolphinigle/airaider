using Misfits.Core;

namespace Misfits.Quests;

/// <summary>The map, its places, and the quests that lead there.</summary>
public sealed class QuestsModule : Module
{
    public override void Add(Registry to)
    {
        to.Content<Weather>("quests/weathers");
        to.Content<Country>("quests/countries");
        to.Content<LandKind>("quests/land-kinds");
        to.Content<Land>("quests/lands");
        to.Content<PlaceKind>("quests/place-kinds");
        to.Content<Place>("quests/places");
        to.Content<Mix>("quests/mixes");
        to.Content<QuestCondition>("quests/conditions");
        to.Content<CurioClips>("quests/curio-voices");
        ContentRules.Add(to);
    }
}
