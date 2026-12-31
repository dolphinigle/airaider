using Misfits.Core;

namespace Misfits.Fight;

/// <summary>A fight from its start to its end. It holds nothing: fighters and foes go in, a record of blows comes out.</summary>
public sealed class FightModule : Module
{
    public override void Add(Registry to)
    {
        SayMoves(to);
        SayFoes(to);
        to.Content<Difficulty>("fight/difficulties");
        to.Content<FoeClass>("fight/classes");
        to.Content<FoeMod>("fight/foe-mods");
        to.Content<EnemyKind>("fight/enemy-kinds");
        to.Content<Enemy>("fight/enemies");
        to.Content<BossWord>("fight/boss-words");
        ContentRules.Add(to);
    }

    /// <summary>What a move or a mod of an attack can do. Alone for the tests of Units, which know attacks and no fights.</summary>
    public static void SayMoves(Registry to)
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
    }

    private static void SayFoes(Registry to)
    {
        to.Language<FoePart>();
        to.Says<MoreHp>();
        to.Says<TakesLess>();
        to.Says<HitsMore>();
        to.Says<ActsFaster>();
        to.Says<Poisons>();
        to.Says<RisesOnce>();
        to.Says<Regenerates>();
        to.Says<DrinksLife>();
        to.Says<HurtsBack>();
        to.Says<Ambushes>();
        to.Says<Answers>();
        to.Says<ThrowsBombs>();
        to.Says<Raises>();
        to.Says<HealsOnce>();
        to.Says<StandsUpOnce>();
    }
}
