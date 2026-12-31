using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.Items.Tests;

/// <summary>A company with a warehouse, and items in it.</summary>
internal static class ItemGame
{
    public static readonly Key<BuildingKind> Warehouse = new("warehouse"), Arsenal = new("arsenal");
    public static readonly Key<Skill> Melee = new("melee"), Magic = new("magic"), Cooking = new("cooking"), Lore = new("lore");

    public static TestGame New()
    {
        TestGame game = Company.New();
        game.Do(change => change.Place(Warehouse, tier: 1, new(3, 0)));
        // Without the gift that comes with it: a test puts in what it needs.
        game.Do(change =>
        {
            foreach ((Item gift, _) in change.Now.Inventoried()) change.Drop(ItemState.Piles, gift);
        });
        return game;
    }

    public static OwnSkill SkillOf(this TestGame game, Id<Unit> unit, Key<Skill> skill) => game.Now.SkillsOf(unit)[skill];

    public static Item Gets(this TestGame game, string kind, double? star = null, Key<Skill>? skill = null)
    {
        Item item = new(new(kind), star is { } of ? Company.Stars(of) : null, skill);
        game.Do(change => change.GiveItem(item));
        return item;
    }
}
