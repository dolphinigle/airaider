using Misfits.Core;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.Finds.Tests;

/// <summary>What the tests of Finds do again and again.</summary>
internal static class Looting
{
    public static readonly Source Gift = new(Line.Of("test/from"), WeWereThere: false);

    private static readonly TestGame Model = new(GameModules.All());

    /// <summary>A fort where nothing but these stands besides the start.</summary>
    public static TestGame FortWith(params string[] buildings)
    {
        TestGame game = Model.Again();
        game.Do(change =>
        {
            change.Found([Company.Dormitory, Company.WorkYard, new("gate"), new("war-room")]);
            foreach (string building in buildings) change.Build(new Key<BuildingKind>(building));
        });
        return game;
    }

    /// <summary>Many of the same thing, each with dice of its own.</summary>
    public static T[] Many<T>(this TestGame game, int count, Func<Change, Dice, T> make)
    {
        T[] all = [];
        game.Do(change => all = [.. Enumerable.Range(0, count).Select(number => make(change, change.Dice("test", number)))]);
        return all;
    }

    /// <summary>It comes, and this is what lies there.</summary>
    public static Find Comes(this TestGame game, NewFind wanted, Source? from = null)
    {
        Id<Find> id = default;
        game.Do(change => id = change.AddCovered(wanted, from ?? Gift));
        return game.Now.Unopened().Single(find => find.Id == id);
    }

    public static Find[] Come(this TestGame game, int count, NewFind wanted, Source? from = null) => [.. Enumerable.Range(0, count).Select(_ => game.Comes(wanted, from))];

    /// <summary>Somebody of this kind is seen, and waits.</summary>
    public static Id<Unit> Seen(this TestGame game, FindKind kind, double star = 2, Source? from = null)
    {
        Find find = game.Comes(new(kind, Company.Stars(star)), from);
        game.Must(new OpenFinds([find.Id]));
        return find.Unit!.Value;
    }

    public static string NameOf(Loot loot) => loot switch
    {
        HoldingLoot { What: var what } when what == Holdings.Gold => "gold",
        HoldingLoot => "goods",
        ItemLoot item => item.Item.Kind.Name,
        CoveredLoot covered => covered.Find.Kind.ToString().ToLowerInvariant(),
        _ => throw new ArgumentOutOfRangeException(nameof(loot)),
    };
}
