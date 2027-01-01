using System.Text.Json;
using Misfits.Core;
using Misfits.Game.Playback.Titles;
using Misfits.Game.Sound;
using Misfits.Media;
using Misfits.Modules;
using Misfits.Quests;
using Misfits.Testing;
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
        foreach ((string name, TitleRow row) in rows)
        {
            Dictionary<string, Deal> deals = row.Deals ?? [];
            IEnumerable<string> pictures = [.. row.Pieces.SelectMany(piece => new[] { piece.Picture, piece.Or }).OfType<string>(), .. (row.Throws ?? []).SelectMany(all => all.Pictures)];
            string[] dealt = [.. pictures.Where(picture => picture.Contains(':', StringComparison.Ordinal))];
            Assert.All(dealt, picture => Assert.True(int.Parse(picture.Split(':')[1], System.Globalization.CultureInfo.InvariantCulture) < deals[picture.Split(':')[0]].Take, $"{name}: {picture}"));
            Assert.All(deals.Values, deal => Assert.True(deal.Of.DistinctBy(lot => lot.Group ?? lot.Picture).Count() >= deal.Take, name));
            IEnumerable<string> all = pictures.Except(dealt).Concat(deals.Values.SelectMany(deal => deal.Of).SelectMany(lot => (lot.Throws ?? []).Append(lot.Picture)));
            Assert.Equal([], all.Distinct().Where(picture => files.Find($"quest-ui/titles/{picture}") is null));
            Assert.Equal([], (row.Sounds ?? []).Select(cue => $"title/{cue.Sound}").Except(heard));
            Assert.True(row.Lasts is not { } lasts || row.Fades < lasts, name);
        }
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
