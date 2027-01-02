using Misfits.Content;
using Misfits.Core;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>What is said on quests as the game deals them, in the words of those who say it.</summary>
public sealed class QuestTalkTests
{
    /// <summary>The AI never answers, and still nobody is at a loss for words.</summary>
    [Fact]
    public void NobodyIsEverAtALossForWords()
    {
        TestGame game = Company.New();
        PeopleWords people = new(TestGame.Folder, "en");
        QuestWords quests = new(TestGame.Folder, "en");
        Id<Unit>[] squad = [game.JoinsPlain(Standing.Merc, "melee", 12), game.JoinsPlain(Standing.Merc, "spirit", 12), game.JoinsPlain(Standing.Thrall, "ranged", 12)];
        Key<Country>[] countries = [.. game.Now.Defs<Country>().Select(country => country.Key)];
        HashSet<SaidWhen> heard = [];
        HashSet<(Id<Unit>, Key<Moment>)> shouts = [];
        for (int number = 0; number < 36; number++)
        {
            Id<Quest> id = default;
            Key<Country> client = countries[number % countries.Length];
            game.Do(change => id = change.AddCard(new(Origin.Outside, 1) { Difficulty = new(number % 2 == 0 ? "medium" : "hard"), Wish = new() { Client = client } }));
            Quest card = game.Now.Quest(id)!;
            foreach ((Id<Unit> unit, string skill) in squad.Zip(["melee", "spirit", "ranged"])) game.Knows(unit, skill, Math.Max(1, card.Level - 2 + number % 7));
            game.Must(new PickQuest(id));
            foreach (Id<Unit> unit in squad) game.Must(new PutInSquad(unit, 3));
            foreach (Id<Unit> unit in squad)
                foreach (Key<Moment> shout in game.Now.ShoutsOf(unit).Where(shout => shouts.Add((unit, shout))))
                    Assert.All(people.LinesOf(game.Now, unit, game.Now.Def(shout)) is { Count: > 0 } lines ? lines : throw new InvalidOperationException($"{unit} shouts nothing at {shout}."),
                        line => Assert.True(!string.IsNullOrWhiteSpace(line.Says) && !line.Says.Contains('{') && (line.Expression ?? game.Now.Def(shout).Clip) is not null, $"{shout}: {line.Says}"));
            game.Must(new SendSquad(id));
            game.Do(QuestsModule.SquadLeaves);
            foreach (Step room in QuestsModule.Rooms(game.Now).ToArray()) game.Do(room);
            game.Do(QuestsModule.SquadHome);

            Assert.False(string.IsNullOrWhiteSpace(quests.OpeningOf(card)?.Says));
            foreach (Spoken line in game.Now.TalkNow().Lines)
            {
                heard.Add(line.When);
                SpokenLine? said = people.SaidIn(game.Now, line.Remark);
                Assert.False(string.IsNullOrWhiteSpace(said?.Says), $"{line.Remark.Tongue} says nothing at {line.Remark.Moment}.");
                Assert.DoesNotContain('{', said!.Says);
                Assert.True(said.Expression is not null || game.Now.Def(line.Remark.Moment).Clip is not null, $"nobody hears how {line.Remark.Moment} is said.");
            }
            foreach (Id<Unit> unit in squad) game.HealAll(unit);
        }
        Assert.Equal(Enum.GetValues<SaidWhen>().ToHashSet(), heard);
    }
}
