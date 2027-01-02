using System.Text.Json;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Playback.Titles;
using Misfits.Game.Sound;
using Misfits.Media;
using Misfits.Modules;
using Misfits.Quests;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Views;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>The rows of a watched quest's great titles: whoever adds one finds here what it lacks.</summary>
public sealed class TitlesTests
{
    private static readonly SetTable Sets = SetTable.Read(Path.Combine(TestGame.Folder, "..", "tools", "media", "sets.json"));

    [Fact]
    public void EveryTitleHasItsPicturesAndSounds()
    {
        LooseFiles files = new(Sets);
        Assert.SkipUnless(files.Find("quest-ui/titles") is not null, "The pictures aren't on this PC.");
        Dictionary<string, TitleRow> rows = JsonSerializer.Deserialize<Dictionary<string, TitleRow>>(files.Find("quest-ui/titles")!.Read(), JsonSerializerOptions.Web)!;
        HashSet<string> heard = [.. JsonSerializer.Deserialize<SoundRow[]>(File.ReadAllText(Path.Combine(TestGame.Folder, "sound", "sounds.json")), JsonSerializerOptions.Web)!.Select(row => row.Key)];
        Assert.Equal([], new[] { "combat-start", "quest-complete", "quest-failed", "plain" }.Except(rows.Keys));
        Dictionary<string, Plate> plates = JsonSerializer.Deserialize<Dictionary<string, Plate>>(files.Find("quest-ui/plates")!.Read(), JsonSerializerOptions.Web)!;
        // A title has its plate, or several under its name: "new-tier/respected".
        string RowOf(string plate) => rows.ContainsKey(plate) ? plate : plate.Split('/')[0];
        Assert.Equal(rows.Keys.Order(), plates.Keys.Select(RowOf).Distinct().Order());
        Assert.Equal([], plates.Values.Where(plate => files.Find($"quest-ui/titles/{plate.Picture}") is null));
        foreach ((string name, TitleRow row) in rows)
        {
            Dictionary<string, Deal> deals = row.Deals ?? [];
            IEnumerable<string> pictures = [.. row.Pieces.SelectMany(piece => new[] { piece.Picture, piece.Or }).OfType<string>(), .. (row.Throws ?? []).SelectMany(all => all.Pictures)];
            string[] dealt = [.. pictures.Where(picture => picture.Contains(':', StringComparison.Ordinal))];
            Assert.All(dealt, picture => Assert.True(int.Parse(picture.Split(':')[1], System.Globalization.CultureInfo.InvariantCulture) < deals[picture.Split(':')[0]].Take, $"{name}: {picture}"));
            Assert.All(deals.Values, deal => Assert.True(deal.Of.Length >= deal.Take, name));
            IEnumerable<string> all = pictures.Except(dealt).Concat(deals.Values.SelectMany(deal => deal.Of).SelectMany(lot => (lot.Throws ?? []).Append(lot.Picture)));
            Assert.Equal([], all.Distinct().Where(picture => files.Find($"quest-ui/titles/{picture}") is null));
            Assert.Equal([], (row.Sounds ?? []).Select(cue => $"title/{cue.Sound}").Except(heard));
            Assert.True(row.Lasts is not { } lasts || row.Fades < lasts, name);
        }
    }

    /// <summary>"Quest Complete" shows two treasures of the place it was won at (D-1103 points 4451, 4461).</summary>
    [Fact]
    public void EveryPlaceHasItsTwoTreasures()
    {
        LooseFiles files = new(Sets);
        Assert.SkipUnless(files.Find("quest-ui/titles") is not null, "The pictures aren't on this PC.");
        IEnumerable<string> all = new TestGame(GameModules.All()).Now.Defs<Place>().SelectMany(place => new[] { $"quest-ui/treasures/{place.Key}-1", $"quest-ui/treasures/{place.Key}-2" });
        Assert.Equal([], all.Where(treasure => files.Find(treasure) is null));
    }

    /// <summary>By width and by height; what stands under it is never larger than half of it, or unreadable.</summary>
    [Theory]
    [InlineData(500, 120, 10, 0)]
    [InlineData(500, 120, 28, 30)]
    [InlineData(440, 90, 16, 12)]
    public void TheWordsStayOnTheirPlate(float wide, float high, int letters, int lettersUnder)
    {
        WordsOnPlate fits = WordsOnPlate.In(new(wide, high), size => size * letters * .6f, lettersUnder == 0 ? null : size => size * lettersUnder * .6f);
        Assert.True(fits.Says * letters * .6f <= wide && fits.High <= high, $"{fits}");
        Assert.True(lettersUnder == 0 ? fits.Under == 0 : fits.Under >= 15 && fits.Under * lettersUnder * .6f <= wide, $"{fits}");
    }

    /// <summary>Whoever won it parties as their own people, gender and skill or style: each of those is drawn.</summary>
    [Fact]
    public void EveryoneIsAtTheirOwnParty()
    {
        LooseFiles files = new(Sets);
        Assert.SkipUnless(files.Find("quest-ui/titles") is not null, "The pictures aren't on this PC.");
        Assert.Equal([], new TestGame(GameModules.All()).Now.Defs<Look>().Select(GoerView.PartyOf).Distinct().Where(one => files.Find($"quest-ui/{one}") is null));
    }

    /// <summary>However few went, as many party as there are places: those who did it, spread out, and others by lot (D-1103 point 4720).</summary>
    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(3)]
    [InlineData(6)]
    public void ThePartyIsAlwaysFull(int went)
    {
        string[] everybody = [.. Enumerable.Range(0, 40).Select(number => $"{number}")], squad = everybody[5..(5 + went)];
        for (int seed = 0; seed < 200; seed++)
        {
            string[] party = new Filled([.. squad, squad[0]], everybody).For(6, new(seed));
            Assert.Equal(6, party.Distinct().Count());
            Assert.Equal(6, party.Length);
            int[] places = [.. squad.Select(one => Array.IndexOf(party, one))];
            Assert.DoesNotContain(-1, places);
            if (went is 2 or 3) Assert.All(places.Index(), one => Assert.Equal(one.Index, one.Item * went / 6));
        }
        Assert.Equal(["a"], new Filled(["a"]).For(2, new(1)));
    }

    /// <summary>A title goes by its condition's key; one that is called otherwise would never be seen.</summary>
    [Fact]
    public void TheConditionsOfTheTitlesAreThere()
    {
        HashSet<string> conditions = [.. new TestGame(GameModules.All()).Now.Defs<QuestCondition>().Select(condition => condition.Key.Name)];
        Assert.Equal([], new[] { "blood-moon", "dread-fog" }.Except(conditions));
    }

    /// <summary>A title has room for two things a condition changes, and each condition changes something.</summary>
    [Fact]
    public void EachConditionSaysWhatItChanges()
    {
        TestGame game = new(GameModules.All());
        foreach (QuestCondition condition in game.Now.Defs<QuestCondition>())
            Assert.InRange(new[] { condition.FoeHp != Share.None, condition.StartHp != Share.None, condition.Reward != Share.None, condition.Gold != Share.None, condition.PaysFavour }.Count(changes => changes), 1, 2);
    }
}
