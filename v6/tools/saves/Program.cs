using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Events;
using Misfits.Modules;
using Misfits.NewGame;
using Misfits.Retirement;
using Misfits.Session;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;

// Saves <folder> [name]: a company as big as the rules allow, the same forty years old, and the same with a squad about to leave, twice: for greenskins in a fort, and with battle items for the crypt of the concept pictures; and the big one some weeks later, with their newspapers; and early in its second year, when much is still to come; and a week of which its report has much to tell; and a new company in its second week, and the same with one of everything in Fortune; and one that the factions like in very different ways. They are opened by the game's own rules once, so a save that no longer
// opens is found here and not in the lag test.
if (args is not [var folder, ..])
{
    Console.Error.WriteLine("Which folder for the saves?");
    return 1;
}
Rules rules = new(TestGame.Content, GameModules.All());
foreach ((string name, Func<TestGame> make) in new (string, Func<TestGame>)[] { ("full", FullFort.New), ("old", FullFort.VeryOld), ("quest", () => FullFort.LeavingFor(new("the-captured-fort"), new("melee"), new("ranged"), new("magic"))),
    ("magic", () => FullFort.LeavingFor(new("the-captured-fort"), new("ranged"), new("magic"), new("spirit"))),
    ("crypt", () => FullFort.Packed(FullFort.Knowing(FullFort.LeavingFor(new("the-crypt"), new("melee"), new("ranged"), new("spirit"))))),
    ("first", First), ("young", YoungCompany.New), ("rising", RisingCompany.New), ("fortune", FullOfFinds.New), ("envoys", Neighbours.New), ("papers", Papers), ("second-year", SecondYear), ("report", BusyWeek.New), ("retired", Retiring) })
{
    if (args is [_, var only] && only != name) continue;
    // Only what an earlier run of this wrote.
    string before = Path.Combine(folder, name);
    if (Directory.Exists(before)) Directory.Delete(before, recursive: true);
    SessionPlace place = new(before, Path.Combine(folder, "reports"), "test", ContentFolder.Fingerprint(TestGame.Content), reading => new(reading.CompanyName(), reading.Week()));
    using GameSession game = new(rules, rules.Load(make().Saved()), new(), Profile.Open(Path.Combine(folder, "profile.json")), place);
}
foreach (string save in Directory.GetFiles(folder, "*.save", SearchOption.AllDirectories)) Console.WriteLine(save);
return 0;

// On its first day, with the War Room.
static TestGame First()
{
    TestGame game = new(GameModules.All());
    game.Begins();
    return game;
}

// Forty weeks as they come, and then the fronts that are seldom: four stars, five, two that could not wait, five about one person, four about two with
// much small news, none at all; and one more as it comes.
static TestGame Papers()
{
    TestGame game = FullFort.New();
    (string Row, int Story)[]?[] fronts = [.. Enumerable.Repeat<(string, int)[]?>(null, 40), [("e0025", 1)], [("e0032", 2)], [("e0056", 1), ("e3853", 1)], [("e0154", 2)], [("e5465", 3)], [], null];
    int years = 0;
    foreach ((string Row, int Story)[]? front in fronts)
    {
        game.Must(new EndWeek());
        // The second special edition has something that could not wait.
        if (game.Now.WeekOfYear(game.Now.Week()) == 1 && ++years == 2) game.Prints((new("e0056"), 1));
        if (front is [("e5465", _)]) game.PrintsSmall((new("n0237"), 3), (new("n0189"), 4), (new("n0550"), 1), (new("n0506"), 4), (new("n0335"), 3), (new("n0165"), 2), (new("n0574"), 1), (new("n0120t3"), 1));
        if (front is not null) game.Prints([.. front.Select(story => (new Key<Event>(story.Row), story.Story))]);
    }
    return game;
}

// The last three papers: somebody retires, somebody comes back, and both at once. The Mail Room has one letter then.
static TestGame Retiring()
{
    TestGame game = FullFort.New();
    while (!game.Now.Mercs().Any(CanRetire)) game.Must(new EndWeek());
    Id<Unit> first = Retires(), second = Retires();
    game.Must(new Rehire(first));
    game.Must(new EndWeek());
    game.Must(new Rehire(second));
    Retires();
    // The game's own rules go on from here: --try ends its week.
    BusyWeek.OnlyAsManyAsTheGameAllows(game, game.Now.Company());
    return game;

    bool CanRetire(Id<Unit> merc) => game.Now.Refuse(new Retire(merc)) is null;

    Id<Unit> Retires()
    {
        Id<Unit> who = game.Now.Mercs().First(CanRetire);
        game.Must(new Retire(who));
        game.Must(new EndWeek());
        return who;
    }
}

static TestGame SecondYear()
{
    TestGame game = FullFort.New();
    while (game.Now.Year(game.Now.Week()) == 1 || game.Now.WeekOfYear(game.Now.Week()) < 6) game.Must(new EndWeek());
    return game;
}
