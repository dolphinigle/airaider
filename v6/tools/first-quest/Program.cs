using Misfits.Core;
using Misfits.Fight;
using Misfits.Modules;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;

// FirstQuest [starts]: how often the one person a company begins with wins each easy quest of the first board, alone: as they are, and with a craft in
// place of their skill for fighting.
int starts = args is [var many, ..] ? int.Parse(many) : 200;
TestGame rules = new(GameModules.All());
foreach (bool canFight in new[] { true, false })
{
    int won = 0, gone = 0, easy = 0, hurt = 0, oneEasyAtLeast = 0;
    for (int start = 1; start <= starts; start++)
    {
        TestGame game = rules.Again((ulong)start);
        game.Begins();
        Id<Unit> who = canFight ? game.Now.Mercs().Single() : NoFighter(game);
        Quest[] board = [.. game.Now.Board().Where(quest => quest.Difficulty == new Key<Difficulty>("easy") && quest.Size == 1)];
        easy += game.Now.Board().Count(quest => quest.Difficulty == new Key<Difficulty>("easy"));
        oneEasyAtLeast += board.Length > 0 ? 1 : 0;
        foreach (Quest quest in board)
        {
            TestGame on = game.Copy();
            on.Must(new PickQuest(quest.Id));
            on.Must(new PutInSquad(who, 1));
            on.Must(new SendSquad(quest.Id));
            Seq<Fact> told = on.Must(new EndWeek());
            gone++;
            if (told.OfType<QuestWon>().Any()) won++;
            if (on.Now.WoundsOf(who).Count > 0) hurt++;
        }
    }
    Console.WriteLine($"{(canFight ? "with" : "without")} a skill for fighting: {won} of {gone} won, {hurt} came home hurt; {easy} easy quests on {starts} boards, and one for a single person on {oneEasyAtLeast}");
}

static Id<Unit> NoFighter(TestGame game)
{
    Id<Unit> who = default;
    for (int turn = 0; turn == 0 || game.Now.AttackOf(who) is not { IsImprovised: true }; turn++)
        game.Do(change => change.Join(who = change.Make(new(Standing.Merc, Line.Of("session/founded")) { Leans = [new SkillLean(new("guaranteed"), new("crafting"), Star.Of(4))] }), Standing.Merc, Arrival.Start));
    return who;
}
