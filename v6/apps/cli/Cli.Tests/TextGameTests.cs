using Misfits.Content;
using Misfits.Core;
using Misfits.Core.Tests.World;
using Misfits.Session;
using Xunit;

namespace Misfits.Cli.Tests;

/// <summary>Plays the made-up game whole, only by typing.</summary>
public sealed class TextGameTests : IDisposable
{
    private readonly string _folder = Directory.CreateTempSubdirectory("misfits-text-").FullName;
    private readonly Game _world = new(new Extras());
    private readonly TextGame _game;

    private sealed record FortView(int Week, int Gold, Seq<RoomRow> Rooms, Seq<Id<Unit>> Idle, Seq<Choice> Buttons);
    private sealed record RoomRow(Id<Room> Room, Seq<string> Workers, long Output);
    private sealed record UnitView(string Name, System.Collections.Immutable.ImmutableSortedDictionary<string, int> Skills, Seq<Choice> Buttons);
    private sealed record Break : Command;

    private static readonly Derived<TheGame, FortView> Fort = new("fort view", (reading, _) => new(
        reading.Of(WeekModule.Date).Week,
        reading.Of(FortModule.Gold).Pieces,
        reading.Of(FortModule.Rooms).Keys.Select(room => reading.Get(WorkModule.View, room)).Select(room => new RoomRow(room.Room, room.Workers, room.Output)).ToSeq(),
        reading.Of(UnitsModule.Units).Keys.Where(unit => reading.Row(WorkModule.Jobs, unit) is null).ToSeq(),
        [new(new Build(Game.KitchenDef), new() { Pays = [new(new("gold"), Amount.Of(FortModule.Price))] }, reading.Refuse(new Build(Game.KitchenDef))), new(new EndWeek(), Cost.Nothing, null)]));
    private static readonly Derived<Id<Unit>, UnitView?> Unit = new("unit view", (reading, id) =>
        reading.Row(UnitsModule.Units, id) is { } unit ? new(unit.Name, unit.Skills, reading.Choices(id)) : null);
    private static readonly Derived<Id<Unit>, Share> Luck = Derived.Estimate<Id<Unit>, Share>("luck", (_, _, unit) => Share.Percent(10 * unit.Number));

    private sealed class Extras : Module
    {
        public override void Add(Registry to) => to.Command<Break>((_, _) => null, (_, _) => throw new InvalidOperationException("Broken on purpose."));
    }

    public TextGameTests()
    {
        Write("fort/buildings.json", """{"kitchen": {"name": "Kitchen"}, "smithy": {"name": "Old smithy"}}""");
        Write("fort.json", """{"too-poor": "Not enough gold"}""");
        Write("work.json", """{"no-skill": "No {skill}", "full": "It is full"}""");
        Write("session.json", """{"week-is-playing": "Wait"}""");
        SessionPlace place = new(Path.Combine(_folder, "saves"), Path.Combine(_folder, "reports"), "test", "test", reading => new("The Mudlarks", reading.Of(WeekModule.Date).Week));
        Profile profile = Profile.Open(Path.Combine(_folder, "profile.json"));
        TextGameParts parts = new(_world.Rules, new(Texts.Read(_folder, "en")), [Page.Of("fort", Fort), Page.Of("unit", Unit).Also("Luck", Luck)], typeof(EndWeek), profile, place);
        _game = new(parts, new(_world.Rules, _world.State, new(), profile, place));
    }

    public void Dispose()
    {
        _game.Dispose();
        Directory.Delete(_folder, recursive: true);
    }

    private void Write(string path, string text)
    {
        string file = Path.Combine(_folder, "text/en", path);
        Directory.CreateDirectory(Path.GetDirectoryName(file)!);
        File.WriteAllText(file, text);
    }

    private void Says(string typed, string page) => Assert.Equal(page.ReplaceLineEndings("\n"), _game.Do(typed));

    [Fact]
    public void AWeekIsPlayedByTyping()
    {
        Says("fort", """
            == fort ==
            Week: 1
            Gold: 0
            Rooms:
              Room        Output
              Kitchen     0
              Old smithy  0
            Idle: Ann, Ben, Cid
            [1] Build Kitchen (10 gold) - not now: Not enough gold
            [2] EndWeek
            """);
        Says("unit ann", """
            == unit ann ==
            Luck: 30%
            Name: Ann
            Skills:
              cooking: 5
            [1] Dismiss Ann
            [2] GiveJob Ann Kitchen
            [3] GiveJob Ann "Old smithy" - not now: No smithing
            """);
        Assert.StartsWith("Not possible: No smithing", _game.Do("3"));
        Assert.StartsWith("== unit ann ==", _game.Do("2"));
        Assert.StartsWith("== unit ann ==", _game.Do("GiveJob Cid \"old smithy\""));
        _game.Do("fort");
        Says("2", """
            * Made: room Kitchen, good bread, how much 5
            * Made: room Old smithy, good nails, how much 4
            * Goal reached: two-goods
            * Cover came: 1
            == fort ==
            Week: 2
            Gold: 0
            Rooms:
              Room        Workers  Output
              Kitchen     Ann      7
              Old smithy  Cid      6
            Idle: Ben
            [1] Build Kitchen (10 gold) - not now: Not enough gold
            [2] EndWeek
            """);
    }

    [Fact]
    public void APreviewShowsOnlyWhatWouldChange()
    {
        _game.Do("fort");
        Says("if GiveJob Ann Kitchen", """
            -   Room        Output
            -   Kitchen     0
            -   Old smithy  0
            - Idle: Ann, Ben, Cid
            +   Room        Workers  Output
            +   Kitchen     Ann      5
            +   Old smithy           0
            + Idle: Ben, Cid
            """);
        Assert.Contains("Idle: Ann, Ben, Cid", _game.Do("again"));
        Says("if 1", "Not possible: Not enough gold");
        Says("if 2", "Dice decide this: nobody can see it beforehand.");
    }

    [Fact]
    public void TwoOfTheSameNameAreToldApartByTheirNumber()
    {
        _game.Do("Hire Ann smithing 2");
        Assert.Contains("Idle: Ann#3, Ben, Cid, Ann#6", _game.Do("fort"));
        Says("unit Ann", "More than one unit is called 'Ann': #3, #6.");
        Assert.Contains("smithing: 2", _game.Do("unit Ann#6"));
        Assert.Contains("[1] Dismiss Ann#6", _game.Do("unit #6"));
        Assert.Contains("It is gone.", _game.Do("1"));
    }

    [Theory]
    [InlineData("dance", "'dance' is no page and no command. Type help.")]
    [InlineData("7", "There is no button 7 here.")]
    [InlineData("unit", "Missing: unit.")]
    [InlineData("unit Zoe", "There is no unit 'Zoe'.")]
    [InlineData("fort now", "Too many words from 'now' on.")]
    [InlineData("Build bakery", "There is no fort/buildings/bakery.")]
    [InlineData("Hire Dan cooking lots", "'lots' isn't a number this can take.")]
    [InlineData("Hire Dan cooking 1.5", "'1.5' isn't a number this can take.")]
    [InlineData("Hire Dan", "Missing: Skill.")]
    [InlineData("Hire \"Dan", "\" is never closed.")]
    [InlineData("again", "No page is open. Type help.")]
    [InlineData("load 9", "Which? \"saves\" lists them with their numbers.")]
    public void WhatIsNotUnderstoodSaysWhatWasExpected(string typed, string answer) => Says(typed, answer);

    [Fact]
    public void SavesAreListedAndLoaded()
    {
        _game.Do("EarnGold 25");
        Says("save Rich at last", "Saved.");
        _game.Do("Build kitchen");
        Assert.True(SpinWait.SpinUntil(() => _game.Do("saves").Contains("Rich at last"), TimeSpan.FromSeconds(20)));
        Says("saves", "1  The Mudlarks, week 1, Rich at last (Own)");
        Says("load 1", "Loaded.");
        Assert.Contains("Gold: 25", _game.Do("fort"));
    }

    [Fact]
    public void AnErrorLeavesAReportAndTheGameGoesOn()
    {
        string said = _game.Do("Break");
        Assert.StartsWith("ERROR: Broken on purpose.\nReport: ", said);
        Assert.True(File.Exists(said.Split("Report: ")[1]));
        Assert.StartsWith("== fort ==", _game.Do("fort"));
    }

    [Fact]
    public void EveryValueIsPrintedRoundedOrWhole()
    {
        Reading reading = _world.Reading;
        Teller teller = new(Texts.Read(_folder, "en"));
        var row = new { Amount = new Amount(123_456), Share = new Share(12_345), Big = 1_234_567L, Kitchen = Game.KitchenDef, IsSo = true, Nothing = (string?)null, None = Seq<int>.Empty, Two = new[] { 1, 2 }.ToSeq() };
        Assert.Equal(["== x ==", "Amount: 1,234.56", "Share: 12.345%", "Big: 1,234,567", "Kitchen: Kitchen", "Is so: yes", "None: none", "Two: 1, 2"], new Printer(reading, teller).Lines("x", row));
        Assert.Equal(["Amount: 1234.56", "Share: 12.345%"], new Printer(reading, teller, isExact: true).Lines("x", row).Skip(1).Take(2));
    }
}
