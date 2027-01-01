using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>The game's own content with one mistake in it: each rule finds its own.</summary>
public sealed partial class ContentRulesTests
{
    private static readonly ContentFiles Right = WithFewPictures(TestGame.Content);

    [Theory]
    [InlineData("units/traits", "brave", "\"opposite\": \"craven\"", "\"opposite\": \"kind\"", "its opposite kind has another one.")]
    [InlineData("units/traits", "brave", "\"of\": \"strength\", ", "\"of\": \"strength\", \"whom\": {\"WholeGame\": {}}, ", "its BornAttribute is for whoever has it")]
    [InlineData("units/numbers", "units", "[[1, [[0, 50], [1, 50]]], ", "[", "\"mods\" needs a row for each star.")]
    [InlineData("units/numbers", "units", "[\"mark\"]", "[\"mood\"]", "Mood is thrown twice.")]
    [InlineData("units/numbers", "units", "\"tall\": \"tall\"", "\"tall\": \"brave\"", "brave is no height.")]
    [InlineData("units/commonness", "lots", "\"weight\": 3000", "\"weight\": 0", "each counts for something.")]
    [InlineData("units/bodies", "beefy", "\"ofMan\"", "\"about\"", "about")]
    [InlineData("units/attack/moves", "cleave", "\"reach\": \"front-and-next\"", "\"reach\": \"front\"", "\"hitOnNext\" is for a move")]
    [InlineData("units/attack/styles", "melee/polearm", "\"class\": \"melee\"", "\"class\": \"cooking\"", "cooking is not for fighting.")]
    [InlineData("units/looks", "catkin-man/alchemy-1", "\"body\": \"chubby\"", "\"body\": \"curvy\"", "the body curvy is not for a Man.")]
    [InlineData("units/looks", "northerner-man/bow-1", "\"heritage\": \"nordic\"", "\"heritage\": \"roman\"", "\"heritage\" must be one of the northerner's")]
    [InlineData("units/looks", "northerner-man/bow-1", ", \"heritage\": \"nordic\"", "", "\"heritage\" must be one of the northerner's")]
    [InlineData("units/looks", "catkin-man/alchemy-1", "\"skill\": \"alchemy\"", "\"skill\": \"melee\"", "melee is for fighting: it needs a style.")]
    [InlineData("units/looks", "northerner-man/bow-1", "\"style\": \"ranged/bow\"", "\"style\": \"melee/natural-weapons\"", "no northerner fights as melee/natural-weapons.")]
    [InlineData("units/looks", "catkin-man/alchemy-1", "\"skill\": \"alchemy\", ", "", "it has a skill or a style, one of them.")]
    [InlineData("units/looks", "catkin-man/alchemy-1", "\"height\": 182", "\"height\": 282", "282 cm is outside")]
    [InlineData("units/looks", "catkin-man/alchemy-1", "#4b4fa8", "4b4fa8", "a colour is written #4b4fa8.")]
    [InlineData("units/looks", "catkin-man/alchemy-1", "\"blow\": \"blow/smash\"", "\"blow\": \"start/bow\"", "start/bow is no sound for Blow.")]
    [InlineData("units/looks", "catkin-man/thrall-alchemy-1", "\"for\": \"thrall\"", "\"for\": \"merc\"", "a merc's look goes by")]
    [InlineData("units/look-grades", "catkin-man/alchemy", "\"aesthete\": \"11020\"", "\"aesthete\": \"11520\"", "aesthete needs a grade from 0 to 4")]
    [InlineData("units/look-grades", "catkin-man/alchemy", "\"aesthete\": \"11020\", ", "", "it doesn't grade everybody")]
    [InlineData("units/look-grades", "catkin-man/alchemy", "[\"catkin-man/alchemy-1\", ", "[", "its looks are not those of one group")]
    [InlineData("units/heights", "catkin-man", "\"shortUpTo\": 178", "\"shortUpTo\": 192", "its four heights must rise.")]
    [InlineData("units/heritages", "desert", "[\"desert\", \"persian\"]", "[\"desert\", \"nordic\"]", "the list nordic is of another people.")]
    [InlineData("units/names", "polynesian", "\"share\": 100000", "\"share\": 90000", "don't make a whole.")]
    [InlineData("units/voices", "bard/man", "\"agreeing\": 2, ", "", "it has no clip agreeing.")]
    [InlineData("units/voices", "bard/man", "\"gender\": \"man\"", "\"gender\": \"woman\"", "there is another one for the same people.")]
    [InlineData("units/moments", "orders/hired", "[\"merc\"]", "[\"captive\"]", "it is for mercs, thralls or both.")]
    [InlineData("units/moments", "orders/hired", "\"fromAi\": 1", "\"fromAi\": 5", "no more lines than the player may write.")]
    [InlineData("units/own-texts", "speech", "\"fromAi\": 140", "\"fromAi\": 240", "the AI writes no longer than the player may.")]
    [InlineData("units/own-texts", "face/calm", ", \"fromAi\": 600", "", "somebody is drawn from it")]
    [InlineData("units/own-texts", "look/clothes", "\"fromAi\": 600", "\"fromAi\": 600, \"heard\": \"work\"", "only of a pose something is heard.")]
    [InlineData("units/numbers", "units", "\"longestLine\": 140", "\"longestLine\": 240", "its lines are no longer than the player's.")]
    [InlineData("units/figure-sounds", "blow/chop", "\"called\": \"chop\"", "\"called\": \"Chop\"", "is written small")]
    [InlineData("units/figure-sounds", "blow/chop", "\"group\": \"sharp\", ", "", "a sound has a group; silence has neither.")]
    public void AMistakeAboutPeopleIsFoundInItsRow(string file, string row, string right, string wrong, string says) => AMistakeIsFoundInItsRow(file, row, right, wrong, says);

    [Theory]
    [InlineData("retirement/numbers", "retirement", "\"leastMemories\": 3", "\"leastMemories\": 6", "a letter tells at least as much as it may.")]
    [InlineData("retirement/numbers", "retirement", "retire/i-am-back", "skill/greeting", "what is said at skill/greeting can't depend on a skill.")]
    [InlineData("retirement/homes", "bandit-hideout", "[\"wolfkin-tribes\", \"western-kingdom\", \"elven-woods\", \"orc-horde\", \"southern-isles\"]", "[]", "no country has such a home.")]
    [InlineData("retirement/jobs", "abbot", "[\"temple\"]", "[]", "it has no home.")]
    [InlineData("retirement/memories", "award", "\"versions\": 2", "\"versions\": 0", "nothing is written for it.")]
    [InlineData("retirement/voices", "aesthete/man", "\"greetings\": 30", "\"greetings\": 0", "it has no greeting that goes with any life.")]
    [InlineData("retirement/voices", "aesthete/man", "{\"job\": \"perfume-maker\", \"home\": \"laboratory\"", "{\"job\": \"perfume-maker\", \"home\": \"tavern\"", "no perfume-maker lives in a tavern.")]
    [InlineData("fort/buildings", "mail-room", "[10, 20, 30, 100]", "[10, 0]", "it says how many it keeps track of at each tier.")]
    public void AMistakeAboutTheRetiredIsFoundInItsRow(string file, string row, string right, string wrong, string says) => AMistakeIsFoundInItsRow(file, row, right, wrong, says);

    [Theory]
    [InlineData("events/events", "e0002", "\"side\": \"good\", ", "", "a random event is good or bad.")]
    [InlineData("events/events", "e0002", "\"comes\": \"random\"", "\"comes\": \"queued\"", "nothing says when it comes.")]
    [InlineData("events/events", "e0092", "\"comes\": \"random\"", "\"comes\": \"must\"", "nothing says when it comes.")]
    [InlineData("events/events", "e0002", "\"cast\": {\"a\": \"merc\", \"b\": \"merc\"}", "\"cast\": {\"b\": \"merc\"}", "there is a B and no A.")]
    [InlineData("events/events", "e0002", "\"stories\": [{\"a\": \"man\", \"b\": \"man\"", "\"stories\": [{\"a\": \"man\", \"b\": \"woman\"", "it has no story for A, a Man, and B, a Man.")]
    [InlineData("events/events", "e0008", "\"b\": \"B\", \"as\": \"rivals\"", "\"b\": \"B\", \"as\": \"friends\"", "ask CouldBecomeTied.")]
    [InlineData("events/events", "e0092", "\"what\": \"dread-fog\"", "\"what\": \"land-in-danger\"", "land-in-danger lies on Land")]
    [InlineData("events/events", "e7242", "\"fits\": {\"a\": \"northerner\", \"b\": \"northerner\"}", "\"c\": \"man\"", "a family's stories say whom they fit")]
    [InlineData("records/news", "n0004", "\"after\": [{\"Told\": {\"fact\": \"Converted\", \"unit\": \"A\", \"as\": \"merc\"}}]", "\"after\": []", "it has no story, or nothing it tells of.")]
    public void AMistakeAboutTheNewsIsFoundInItsRow(string file, string row, string right, string wrong, string says) => AMistakeIsFoundInItsRow(file, row, right, wrong, says);

    [Theory]
    // Quests
    [InlineData("quests/places", "the-robbers-woods", "\"country\": \"elven-woods\"", "\"country\": \"orc-horde\"", "spider-woods lies in another country.")]
    [InlineData("quests/places", "the-robbers-woods", "\"picture\": \"q001\"", "\"picture\": \"q321\"", "another place has the same pictures.")]
    [InlineData("quests/places", "the-robbers-woods", "\"holds\": [\"recruit\"]", "\"holds\": [\"gold\"]", "no curio holds Recruit.")]
    [InlineData("quests/places", "the-robbers-woods", "\"isForBoss\": true", "\"isForBoss\": false", "it needs 10 rooms for a curio and 2 for a boss.")]
    [InlineData("quests/places", "the-robbers-woods", "\"other\": \"o3-4-1\"", "\"other\": \"c1-4-1\"", "two are called c1-4-1.")]
    [InlineData("quests/places", "the-robbers-woods", "\"rooms\": [\"r2\", \"r10\"]", "\"rooms\": [\"r2\", \"r12\"]", "c1-4-1 needs rooms that are for a curio.")]
    [InlineData("quests/places", "the-robbers-woods", "\"skill\": \"smithing\"", "\"skill\": \"roguery\"", "c1-4-1 needs two or three skills, each once.")]
    [InlineData("quests/places", "the-robbers-woods", "\"voice\": {\"manner\": \"haughty\", \"gender\": \"man\"}, ", "", "c2-3-2 is a person and has no voice.")]
    [InlineData("quests/curio-voices", "haughty/woman", "\"manner\": \"haughty\"", "\"manner\": \"jolly\"", "nobody was recorded as Haughty and Woman.", "quests/places")]
    [InlineData("quests/land-kinds", "desert", ", \"winter\": [\"sandstorm\"]", "", "it has no weather for winter.")]
    [InlineData("quests/mixes", "light-medium", "\"openedBy\": \"medium\"", "\"openedBy\": \"easy\"", "it has a card that is harder than what opens it.")]
    [InlineData("quests/conditions", "blood-moon", "\"on\": \"all\"", "\"on\": \"all\", \"hasSureCard\": true", "it lies on every card")]
    [InlineData("quests/conditions", "bounty-on-an-enemy", "\"on\": \"enemy\"", "\"on\": \"enemy\", \"paysFavour\": true", "favour is a country's.")]
    // Factions
    [InlineData("factions/factions", "orc-horde", "\"people\": \"orc\"", "\"people\": \"elf\"", "elven-woods has the same people.")]
    [InlineData("factions/factions", "orc-horde", "\"crown\": \"mine\"", "\"crown\": \"library\"", "elven-woods teaches the same building.")]
    [InlineData("factions/factions", "orc-horde", "\"mining\"", "\"lore\"", "elven-woods asks for lore, too.")]
    [InlineData("factions/envoys", "horde-man1", "\"gender\": \"man\"", "\"gender\": \"woman\"", "it needs 4 envoys who are a Man.", "factions/factions")]
    public void AMistakeAboutPlacesIsFoundInItsRow(string file, string row, string right, string wrong, string says, string? saidIn = null) => AMistakeIsFoundInItsRow(file, row, right, wrong, says, saidIn);

    [Theory]
    // Fort
    [InlineData("fort/numbers", "fort", "\"goldPerFloor\": 1000", "\"goldPerFloor\": 0", "no place is given away.")]
    [InlineData("fort/numbers", "fort", "\"most\": 30", "\"most\": 0", "come to an end.")]
    [InlineData("fort/numbers", "fort", "\"tiles\": {\"fromStart\": 2", "\"tiles\": {\"fromStart\": 0", "a building begins with a tile")]
    [InlineData("fort/buildings", "tavern", "\"eachTier\": [{\"stat\": \"Effectiveness\", \"share\": 10000}]", "\"eachTier\": []", "that is nothing here.")]
    [InlineData("fort/upgrades", "farm/supplies-3", "\"tier\": 3", "\"tier\": 2", "no supplies are called anything at tier 2.")]
    [InlineData("fort/buildings", "smithy", "\"needs\": [[\"mine\"]]", "\"needs\": [[\"smithy\"]]", "nobody can ever build it")]
    [InlineData("fort/buildings", "infirmary", "\"name\": \"patient\"", "\"name\": \"doctor\"", "two of its jobs have the same name.")]
    [InlineData("fort/buildings", "war-room", "\"fromTiers\": [{\"tier\": 2", "\"fromTiers\": [{\"tier\": 7", "it never reaches tier 7")]
    [InlineData("fort/upgrades", "farm/grain", "\"good\": \"grain\"", "\"good\": null", "it says no good.")]
    [InlineData("fort/upgrades", "farm/grain", "\"tier\": 1", "\"tier\": 5", "farm never reaches one of its tiers.")]
    [InlineData("fort/upgrades", "farm/seat-farmer", "\"copies\": 4", "\"copies\": 3", "it has 4 prices for 3.")]
    [InlineData("fort/upgrades", "farm/seat-farmer", "\"job\": \"farmer\"", "\"job\": \"cook\"", "a seat says at which job of farm")]
    [InlineData("fort/upgrades", "farm/supplies-4", "\"after\": \"farm/supplies-3\"", "\"after\": \"mine/supplies-3\"", "mine/supplies-3 is of another building.")]
    // Needs
    [InlineData("needs/needs", "food", "\"whose\": \"merc\"", "\"whose\": \"captive\"", "only mercs and thralls have needs.")]
    [InlineData("needs/items", "food/bread", "\"tier\": 3", "\"tier\": 2", "is of another tier")]
    [InlineData("needs/comforts", "rugs", "\"key\": \"rugs\"", "\"key\": \"carpets\"", "there is no stock/goods/carpets")]
    // Work
    [InlineData("work/recipes", "alchemy-lab/bombs", "\"building\": \"alchemy-lab\"", "\"building\": \"market\"", "market makes no goods.")]
    [InlineData("work/recipes", "alchemy-lab/bombs", "\"unlockedBy\": \"alchemy-lab/bombs\"", "\"unlockedBy\": \"alchemy-lab/acid\"", "alchemy-lab/acid unlocks something else.")]
    [InlineData("work/recipes", "alchemy-lab/bombs", "\"from\": [\"pottery\", ", "\"from\": [", "it is made of 2 goods and takes 3.")]
    [InlineData("work/recipes", "alchemy-lab/acid/mushrooms", "\"order\": 2", "\"order\": 1", "another recipe has the same turn.")]
    [InlineData("fort/buildings", "market", "{\"SellsGoods\": {}}", "{\"MakesGoods\": {}}", "it can make nothing when it is built.")]
    // Items
    [InlineData("items/items", "attribute-trade", "\"stars\": []", "\"stars\": [1, 2]", "it comes in 2 stars and has 1 worths and 1 rarities.")]
    [InlineData("items/battle-items", "blinding-smoke", "\"goods\": [\"dark-essence\", \"bombs\"]", "\"goods\": []", "it takes no goods.")]
    [InlineData("items/battle-items", "blinding-smoke", "\"onlyFor\": \"ranged\"", "\"onlyFor\": \"cooking\"", "cooking is not for fighting.")]
    [InlineData("items/battle-items", "blinding-smoke", "\"tier\": 4", "\"tier\": 3", "is of another tier")]
    [InlineData("fort/upgrades", "arsenal/t5", "\"needsBlueprint\": true", "\"needsBlueprint\": false", "no battle item comes with it.")]
    // Relics
    [InlineData("relics/relics", "alchemy-2-1", "\"star\": 2", "\"star\": 1", "relics have 2 to 5 whole stars.")]
    // Captives
    [InlineData("captives/recovery", "level-5", "\"teacherLevel\": 5", "\"teacherLevel\": 4", "two rows have the same level.")]
    [InlineData("captives/recovery", "level-21", "\"teacherLevel\": 21", "\"teacherLevel\": 23", "the level below is missing.")]
    [InlineData("captives/recovery", "level-21", "\"weeks\": [1, ", "\"weeks\": [0, ", "it needs whole weeks for each of the nine stars.")]
    [InlineData("captives/traits", "brave/merc", "\"becomes\": \"merc\"", "\"becomes\": \"captive\"", "captives become mercs or thralls.")]
    [InlineData("captives/traits", "brave/merc", "\"trait\": \"brave\"", "\"trait\": \"calm\"", "another row says what calm does.")]
    // Relations
    [InlineData("relations/traits", "chaste", "\"key\": \"chaste\"", "\"key\": \"modest\"", "there is no trait of this name.")]
    [InlineData("relations/ties", "cousin", "\"down\": 2", "\"down\": 1", "another row lies the same way.")]
    [InlineData("relations/ties", "further", "\"opinion\": 5", "\"opinion\": 5, \"up\": 3", "it needs both ways, up and down, or none.")]
    // Goals
    [InlineData("records/goals", "healing-wounds", "\"building\": \"infirmary\"", "\"building\": \"hospital\"", "there is no fort/buildings/hospital.")]
    [InlineData("records/goals", "healing-wounds", "\"name\": \"heal-an-injury-in-the-infirmary\"", "\"name\": \"build-the-infirmary\"", "two of its steps have the same name.")]
    [InlineData("records/goals", "healing-wounds", "[{\"BuildingStands\": {\"building\": \"infirmary\"}}]", "[]", "build-the-infirmary would be done from the start")]
    [InlineData("records/goals", "healing-wounds", "\"leadsTo\": \"items\"", "\"leadsTo\": \"potions\"", "leads to potions, and there is no such page.")]
    [InlineData("records/goals", "healing-wounds", "\"appears\": [{\"Told\": {\"fact\": \"Wounded\"}}, {\"RungWasReached\": {\"rung\": \"step-15\"}}], ", "", "it is hidden for good")]
    [InlineData("records/goals", "well-prepared", "\"after\": [\"the-first-quest\"]", "\"after\": [\"well-prepared\"]", "it comes after itself.")]
    [InlineData("records/goals", "higher-tiers", "crystal-candelabra", "pot-of-lavender", "healing-wounds wins the same.")]
    public void AMistakeIsFoundInItsRow(string file, string row, string right, string wrong, string says, string? saidIn = null)
    {
        string path = Right.Base.Keys.Single(one => Path.ChangeExtension(one, null) == file);
        Seq<Fault> faults = ContentCheck.Of(With(path, $"\"key\": \"{row}\"", right, wrong), GameModules.All());
        Assert.Contains(faults, fault => Path.ChangeExtension(fault.File, null) == (saidIn ?? file) && fault.What.Contains(says, StringComparison.Ordinal));
    }

    [Fact]
    public void WhoeverCanBeMadeHasALook() => Assert.Contains(
        ContentCheck.Of(Right, GameModules.All()), fault => fault.Row == "elf" && fault.What == "there is no look for a Merc (Woman) of cooking.");

    [Fact]
    public void ALookThatDoesSomethingElseIsMissedInItsGroup() => Assert.Contains(
        ContentCheck.Of(With("units/looks.jsonl", "\"key\": \"catkin-man/thrall-spirit-1\"", "\"style\": \"spirit/nature\"", "\"style\": \"spirit/fae\""), GameModules.All()),
        fault => fault.File == "units/look-grades.jsonl" && fault.What.Contains("those of one group", StringComparison.Ordinal));

    [Fact]
    public void WhatFiguresAndDecorationsSoundLikeIsInTheSoundTable()
    {
        Rules rules = new(Right, GameModules.All());
        using JsonDocument table = JsonDocument.Parse(Right.Base["sound/sounds.json"]);
        HashSet<string?> sounds = [.. table.RootElement.EnumerateArray().Select(row => row.GetProperty("key").GetString())];
        Reading reading = rules.Read(rules.Start(0));
        Assert.DoesNotContain(reading.Defs<FigureSound>(), sound => sound.Sound is not null && !sounds.Contains(sound.Sound));
        Assert.DoesNotContain(reading.Defs<Decoration>(), decoration => decoration.Heard is not null && !sounds.Contains(decoration.Heard));
    }

    [Fact]
    public void WhatIsHeardAtThePlacesIsInTheSoundTable()
    {
        string places = Encoding.UTF8.GetString(TestGame.Content.Base["quests/places.jsonl"].Span), table = Encoding.UTF8.GetString(Right.Base["sound/sounds.json"].Span);
        string[] heard = [.. Heard().Matches(places).Select(found => found.Value).Distinct()];
        Assert.InRange(heard.Length, 200, 1000);
        Assert.DoesNotContain(heard, sound => !table.Contains($"\"key\": {sound}", StringComparison.Ordinal));
    }

    [GeneratedRegex("\"(?:ambience/|struck/|cry/|effect/|step-)[a-z0-9-]+\"")]
    private static partial Regex Heard();

    [Fact]
    public void EachClassHasItsStandIn() => Assert.Contains(
        ContentCheck.Of(With("units/stand-in-sounds.json", "\"key\": \"magic\"", "\"class\": \"magic\", ", ""), GameModules.All()),
        fault => fault.Row == "magic" && fault.What.Contains("stand-in-sounds", StringComparison.Ordinal));

    [Theory]
    [InlineData("\"wood\": 368", "\"wool-sock\": 368", "there can be no amount of wool-sock.")]
    [InlineData("\"wood\": 368", "\"wood\": 0", "0.00 wood is no price and no gift.")]
    public void APriceNobodyCanPayIsFound(string right, string wrong, string says) =>
        Assert.Contains(ContentCheck.Of(With(ContentFiles.Balance, "\"fort/buildings/farm\"", right, wrong), GameModules.All()), fault => fault.Row == "farm" && fault.What.Contains(says, StringComparison.Ordinal));

    [Theory]
    [InlineData("work/recipes.json", "\"unlockedBy\": \"alchemy-lab/bombs\"", "\"unlockedBy\": null", "alchemy-lab/bombs", "no recipe comes with it.")]
    [InlineData("relics/relics.jsonl", "\"effect\": \"alchemy\", \"star\": 2", "\"effect\": \"alchemy\", \"star\": 3", "alchemy", "there is no relic for it at 2 stars.")]
    public void WhatIsMissingIsSaidWhereItIsMissed(string file, string right, string wrong, string row, string says)
    {
        string before = Encoding.UTF8.GetString(Right.Base[file].Span);
        Assert.Contains(right, before);
        Assert.Contains(ContentCheck.Of(With(file, before.Replace(right, wrong)), GameModules.All()), fault => fault.Row == row && fault.What == says);
    }

    /// <summary>The line of one row, changed.</summary>
    private static ContentFiles With(string file, string row, string right, string wrong)
    {
        string[] lines = Encoding.UTF8.GetString(Right.Base[file].Span).Split('\n');
        int at = Array.FindIndex(lines, line => line.Contains(row, StringComparison.Ordinal));
        Assert.True(at >= 0, $"{row} is not in {file}.");
        Assert.Contains(right, lines[at]);
        lines[at] = lines[at].Replace(right, wrong);
        return With(file, string.Join('\n', lines));
    }

    private static ContentFiles With(string file, string text) =>
        Right with { Base = new Dictionary<string, ReadOnlyMemory<byte>>(Right.Base) { [file] = Encoding.UTF8.GetBytes(text) } };

    /// <summary>Each mistake is looked for on its own, and with all looks, enemies and places there that would take minutes. The check before each build has them all.</summary>
    private static ContentFiles WithFewPictures(ContentFiles all)
    {
        Dictionary<string, ReadOnlyMemory<byte>> files = new(all.Base);
        string[] looks = ["catkin-man/", "northerner-man/"];
        foreach ((string file, string[] ofWhom) in new[] { ("units/looks.jsonl", looks), ("units/look-grades.jsonl", looks), ("fight/enemies.jsonl", ["bandits-"]), ("quests/places.jsonl", ["the-robbers-woods", "skull-island"]), ("events/events.jsonl", ["e0002\"", "e0008\"", "e0092\"", "e7242\""]) })
            files[file] = Encoding.UTF8.GetBytes(string.Join('\n', Encoding.UTF8.GetString(files[file].Span).Split('\n').Where(line => ofWhom.Any(who => line.StartsWith($"{{\"key\": \"{who}", StringComparison.Ordinal)))));
        return all with { Base = files };
    }
}
