using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Modules;

/// <summary>
/// Words that content already uses and whose systems are still to be built, so that every row can be checked today. Each goes from here when its
/// system comes: the registry refuses a word that is there twice.
/// </summary>
internal sealed class NotBuiltYet : Module
{
    private static readonly string[] Numbers =
        ["Wage", "TraitMood", "QuestGold", "Damage", "Cooldown", "Crit", "Effectiveness", "Keeping", "BattleItemUpkeep", "RelicStrength", "BoardCards", "EscapeGap"];

    public override void Add(Registry to)
    {
        Number("Attribute", Aspect<string>.By(Whichever<AttributeKind>));
        Number("BornAttribute", Aspect<string>.By(Whichever<AttributeKind>));
        Number("UnitWork", Aspect<string>.By(Whichever<BuildingKind>));
        foreach (string name in Numbers) Number(name);

        to.Says<MakesGoods>();
        to.Says<GivesControl>();
        to.Says<Heals>();
        to.Says<GivesPrestige>();
        to.Says<EarnsPrestige>();
        to.Says<Teaches>();
        to.Says<HoldsCaptives>();
        to.Says<TrainsCaptives>();
        to.Says<GivesVacation>();
        to.Says<TakesThrallsOnVacation>();
        to.Says<SparesTheIdle>();
        to.Says<KeepsRetired>();
        to.Says<FindsRecruits>();
        to.Says<FindsCaptives>();
        to.Says<AsksForSkill>();
        to.Says<AsksForPeople>();
        to.Says<OpensBoard>();
        to.Says<OffersQuests>();
        to.Says<AimsReward>();
        to.Says<ShunsReward>();
        to.Says<OpensInventory>();
        to.Says<OpensBattleItems>();
        to.Says<OpensRelics>();
        to.Says<CombinesRelics>();
        to.Says<SellsGoods>();
        to.Says<SellsInWinter>();
        to.Says<DealsRequests>();
        to.Says<MoreRequests>();
        to.Says<OpensCaptiveRequests>();
        to.Says<SellsCaptives>();
        to.Says<MeetsFactions>();

        void Number(string name, Aspect<string>? of = null) => to.Stat(new Stat<string, Amount>(name, (_, _) => []) { Of = of });
    }

    private static Key<TDef> Whichever<TDef>(string name) => new(name);
}
