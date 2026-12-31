using Misfits.Core;
using Misfits.Items;

namespace Misfits.Modules;

/// <summary>
/// Words that content already uses and whose systems are still to be built, so that every row can be checked today. Each goes from here when its
/// system comes: the registry refuses a word that is there twice.
/// </summary>
internal sealed class NotBuiltYet : Module
{
    private static readonly string[] Numbers =
        ["QuestGold", "EscapeGap",
         "LeadsSquad"];

    public override void Add(Registry to)
    {
        foreach (string name in Numbers) Number(name);

        to.Says<GivesPrestige>();
        to.Says<EarnsPrestige>();
        to.Says<KeepsRetired>();
        to.Says<HelpsAtChecks>();
        to.Says<SellsGoods>();
        to.Says<SellsInWinter>();
        to.Says<DealsRequests>();
        to.Says<MoreRequests>();
        to.Says<OpensCaptiveRequests>();
        to.Says<SellsCaptives>();
        to.Says<MeetsFactions>();

        void Number(string name) => to.Stat(new Stat<string, Amount>(name, (_, _) => []));
    }
}
