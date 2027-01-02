using Misfits.Core;
using Misfits.Fort;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.TestCompany;

/// <summary>A young company whose first librarian makes it known: as its week ends it reaches small steps of Prestige and new tiers, the highest of them Noticed.</summary>
public static class RisingCompany
{
    /// <summary>With the Gate's 10 it makes 30 Prestige.</summary>
    private const int Lore = 3;

    public static TestGame New()
    {
        TestGame game = YoungCompany.New();
        Key<BuildingKind> library = new("library");
        game.Do(change => change.Build(library));
        Id<Unit> librarian = game.JoinsPlain(Standing.Merc, "lore", Lore);
        game.Must(new GiveJob(librarian, new(library, "librarian")));
        return game;
    }
}
