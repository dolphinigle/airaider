using Misfits.Core;

namespace Misfits.Fight;

/// <summary>A fight from its start to its end. It holds nothing: fighters and foes go in, a record of blows comes out.</summary>
public sealed class FightModule : Module
{
    public override void Add(Registry to)
    {
        to.Says<KnocksBack>();
        to.Says<Weakens>();
        to.Says<Marks>();
        to.Says<HurtsOn>();
        to.Says<Blocks>();
        to.Says<Braces>();
        to.Says<StrikesBack>();
        to.Says<HealsSelf>();
        to.Says<HealsMostHurt>();
        to.Says<ShieldsFront>();
        to.Says<HurriesOthers>();
        to.Says<StrengthensOthers>();
        to.Says<StrengthensFront>();
        to.Says<HitsHarder>();
        to.Says<TakesLonger>();
        to.Says<MoreCriticals>();
        to.Says<HarderOnHurt>();
        to.Says<HarderWhenHurt>();
        to.Says<HarderEachUse>();
        to.Says<ChangesDamage>();
    }
}
