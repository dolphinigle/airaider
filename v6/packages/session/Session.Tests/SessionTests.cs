using Misfits.Core;
using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Session.Tests;

/// <summary>Plays the made-up game through a session, with files on the real disk and a clock of its own.</summary>
public sealed class SessionTests : IDisposable
{
    private static readonly TimeSpan Patience = TimeSpan.FromSeconds(20);
    private readonly string _folder = Directory.CreateTempSubdirectory("misfits-session-").FullName;
    private readonly Clock _clock = new();
    private readonly Gate _gate = new();
    private string _company = "The Mudlarks";

    private sealed class Clock : TimeProvider
    {
        public DateTimeOffset Now = new(2027, 1, 1, 12, 0, 0, TimeSpan.Zero);
        public override DateTimeOffset GetUtcNow() => Now;
    }

    /// <summary>A slow value the test can hold up, and a command that breaks.</summary>
    private sealed class Gate : Module
    {
        public readonly ManualResetEventSlim Open = new(true);
        public int Asked;
        public readonly Derived<TheGame, int> SlowGold;

        public Gate() => SlowGold = new("slow gold", (reading, _) =>
        {
            Interlocked.Increment(ref Asked);
            int gold = reading.Of(FortModule.Gold).Pieces;
            Open.Wait(Patience);
            return gold < 0 ? throw new InvalidOperationException("Debt.") : gold;
        });

        public override void Add(Registry to)
        {
            to.Command<Break>((_, _) => null, (_, _) => throw new InvalidOperationException("Broken on purpose."));
            to.Command<Rob>((_, _) => null, (change, rob) => FortModule.Earn(change, -rob.Pieces));
        }
    }

    private sealed record Break : Command;
    private sealed record Rob(int Pieces) : Command;

    public void Dispose()
    {
        _gate.Open.Dispose();
        Directory.Delete(_folder, recursive: true);
    }

    private SessionPlace Place => new(Path.Combine(_folder, "saves"), Path.Combine(_folder, "reports"), "0.6.0+test", "content-1", reading => new(_company, reading.Of(WeekModule.Date).Week) { Faces = ["ann"] })
    {
        Clock = _clock,
        ProfileRules = [ProfileRule.On<Made>((_, made) => [$"goods/{made.Good}"])],
    };

    private string ProfilePath => Path.Combine(_folder, "profile.json");
    private Saves Saves => new(Place.SaveFolder);

    private GameSession Begin(out Game game, string company = "The Mudlarks")
    {
        _company = company;
        game = new(_gate);
        GameSession session = new(game.Rules, game.State, new(), Profile.Open(ProfilePath), Place);
        Assert.Null(session.Do(new GiveJob(Game.Ann, Game.Kitchen)).Refused);
        return session;
    }

    private void PlayWeek(GameSession session)
    {
        _clock.Now += TimeSpan.FromSeconds(1);
        Assert.Null(session.BeginWeek(new EndWeek()));
        WaitFor(() => session.Week is not null);
        session.ArriveHome();
    }

    private static void WaitFor(Func<bool> isSo) => Assert.True(SpinWait.SpinUntil(isSo, Patience), "It never came.");

    private FoundSave SaveOf(SaveKind kind) => Assert.Single(Saves.All(), save => save.About?.Kind == kind);

    [Fact]
    public void TheWeekIsWorkedOutBesideTheGameAndNothingElseHappensMeanwhile()
    {
        using GameSession session = Begin(out _);
        GameState before = session.Reading.State;
        Assert.Throws<InvalidOperationException>(() => session.WeekReading);
        Assert.Null(session.BeginWeek(new EndWeek()));
        Assert.Equal("session/week-is-playing", session.Do(new EarnGold(1)).Refused?.Why.Key);
        Assert.Equal("session/week-is-playing", session.Save("Mine")?.Why.Key);
        Assert.Equal("session/week-is-playing", session.BeginWeek(new EndWeek())?.Why.Key);
        WaitFor(() => session.Week is not null);
        Assert.Contains(session.Week!.Facts, fact => fact is Made);
        // Whoever shows the week sees it from both sides, and the game stays where it was until they are home.
        Assert.Same(before, session.Reading.State);
        Assert.Equal(2, session.WeekReading.Of(WeekModule.Date).Week);
        session.ArriveHome();
        Assert.Equal(2, session.Reading.Of(WeekModule.Date).Week);
        Assert.Null(session.Do(new EarnGold(1)).Refused);
        Assert.Null(session.Save("Mine"));
    }

    [Fact]
    public void WhoeverClosesTheGameInAWeekSeesItEndTheSameWay()
    {
        Result week;
        Game game;
        using (GameSession session = Begin(out game))
        {
            session.BeginWeek(new EndWeek());
            WaitFor(() => session.Week is not null);
            week = session.Week!;
        }

        using GameSession again = GameSession.Open(game.Rules, SaveOf(SaveKind.Now).Path, Profile.Open(ProfilePath), Place);
        Assert.Equal(1, again.Reading.Of(WeekModule.Date).Week);
        again.BeginWeek(new EndWeek());
        WaitFor(() => again.Week is not null);
        Assert.Equal(week.Facts, again.Week!.Facts);
        Assert.Equal(game.Rules.Save(week.State), game.Rules.Save(again.Week.State));
    }

    [Fact]
    public void ASlowAnswerNeverHoldsTheGameUpAndALateOneStandsUntilTheNext()
    {
        using GameSession session = Begin(out _);
        _gate.Open.Reset();
        Assert.Equal(new(0, false, true), session.Ask(_gate.SlowGold, default));
        WaitFor(() => _gate.Asked == 1);
        long moment = session.Moment;
        session.Do(new EarnGold(5)); // The answer under way is about no gold.
        _gate.Open.Set();
        WaitFor(() => session.Moment > moment + 1);
        Assert.Equal(0, session.Ask(_gate.SlowGold, default).Last); // Out of date, but better than none for whoever keeps clicking.
        WaitFor(() => session.Ask(_gate.SlowGold, default) == new Answer<int>(5, true, false));

        _gate.Open.Reset();
        session.Do(new EarnGold(2));
        Assert.Equal(new(5, true, true), session.Ask(_gate.SlowGold, default));
        _gate.Open.Set();
        WaitFor(() => session.Ask(_gate.SlowGold, default) == new Answer<int>(7, true, false));

        int asked = _gate.Asked;
        session.Do(new GiveJob(Game.Ben, Game.Kitchen)); // Nothing to do with gold.
        WaitFor(() => !session.Ask(_gate.SlowGold, default).IsBeingWorkedOut);
        Assert.Equal(asked, _gate.Asked);
    }

    [Fact]
    public void AnAnswerThatBreaksIsSaidOnceAndTheGameGoesOn()
    {
        using GameSession session = Begin(out _);
        session.Do(new Rob(3));
        Exception? said = null;
        WaitFor(() => (said = Record.Exception(() => session.Ask(_gate.SlowGold, default))) is not null);
        Assert.Equal("Debt.", said!.InnerException?.Message);
        Assert.False(session.Ask(_gate.SlowGold, default).IsBeingWorkedOut);
        session.Do(new EarnGold(10));
        WaitFor(() => session.Ask(_gate.SlowGold, default) == new Answer<int>(7, true, false));
    }

    [Fact]
    public void TheStartsOfTheLastThreeWeeksStay()
    {
        using (GameSession session = Begin(out _))
            for (int week = 1; week <= 5; week++) PlayWeek(session);
        Assert.Equal([4, 5, 6], Saves.All().Where(save => save.About?.Kind == SaveKind.WeekStart).Select(save => save.About!.Game.Week).Order());
        Assert.Equal(6, SaveOf(SaveKind.Now).About?.Game.Week);
    }

    /// <summary>Whoever goes back to an older save goes on from there: what they play now is newer than what they left.</summary>
    [Fact]
    public void AfterGoingBackTheStartsOfTheWeeksPlayedSinceStay()
    {
        Game game;
        using (GameSession session = Begin(out game))
        {
            session.Save("Week one");
            for (int week = 1; week <= 5; week++) PlayWeek(session);
        }
        using (GameSession again = GameSession.Open(game.Rules, SaveOf(SaveKind.Own).Path, Profile.Open(ProfilePath), Place))
            for (int week = 1; week <= 2; week++) PlayWeek(again);
        Assert.Equal([2, 3, 6], Saves.All().Where(save => save.About?.Kind == SaveKind.WeekStart).Select(save => save.About!.Game.Week).Order());
    }

    [Fact]
    public void TwoCompaniesOfOneNameKeepTheirOwnSaves()
    {
        foreach (int gold in new[] { 1, 2 })
        {
            using GameSession session = Begin(out _);
            session.Do(new EarnGold(gold));
            session.Save("Home");
        }
        Assert.Equal(2, Saves.All().Count(save => save.About?.Kind == SaveKind.Own));
        Assert.Equal(2, Saves.All().Count(save => save.About?.Kind == SaveKind.Now));
    }

    [Fact]
    public void ALoadedGameIsTheSameWithItsDesk()
    {
        Game game;
        using (GameSession session = Begin(out game))
        {
            session.Desk.Set("market.tiers", new[] { 1, 3 });
            session.Do(new EarnGold(3));
            Assert.Null(session.Save("Before the raid / 1"));
        }

        FoundSave own = SaveOf(SaveKind.Own);
        Assert.Equivalent(new AboutSave("0.6.0+test", "content-1", new("The Mudlarks", 1) { Faces = ["ann"] }, own.About!.Number, "Before the raid / 1", SaveKind.Own, _clock.Now), own.About, strict: true);
        using GameSession again = GameSession.Open(game.Rules, own.Path, Profile.Open(ProfilePath), Place);
        Assert.Equal(3, again.Reading.Of(FortModule.Gold).Pieces);
        Assert.Equal([1, 3], again.Desk.Get<int[]>("market.tiers", []));
        Assert.Equal("cards", again.Desk.Get("market.tiers", "cards"));
        Assert.Equal("The Mudlarks", again.Company);
    }

    [Fact]
    public void ACompanyWithAnotherNameKeepsItsFolder()
    {
        using (GameSession session = Begin(out _))
        {
            session.Save("Before");
            _company = "The Iron Larks";
            session.Save("After");
        }
        Assert.Single(Directory.GetDirectories(Place.SaveFolder));
        Assert.Equal(["The Iron Larks", "The Iron Larks", "The Mudlarks"], Saves.All().Select(save => save.About!.Game.Company).Order(StringComparer.Ordinal));
    }

    [Fact]
    public void TwoTitlesThatLookAlikeInAFileNameStayTwoSaves()
    {
        using (GameSession session = Begin(out _))
            foreach (string title in new[] { "raid?", "raid!", "Raid", "Überfall", "突袭", "con" }) session.Save(title);
        Assert.Equal(6, Saves.All().Count(save => save.About?.Kind == SaveKind.Own));
    }

    [Fact]
    public void ACrashCostsNoMoreThanAMinute()
    {
        GameSession crashed = Begin(out Game game);
        _clock.Now += TimeSpan.FromSeconds(61);
        crashed.Do(new EarnGold(9));
        WaitFor(() => Saves.All().Count == 1);
        using GameSession again = GameSession.Open(game.Rules, SaveOf(SaveKind.Now).Path, Profile.Open(ProfilePath), Place);
        Assert.Equal(9, again.Reading.Of(FortModule.Gold).Pieces);
        crashed.Dispose();
    }

    [Fact]
    public void ABrokenSaveOpensAsTheOneBeforeItAndOneAloneIsRefused()
    {
        Game game;
        using (GameSession session = Begin(out game))
        {
            session.Save("Mine");
            session.Do(new EarnGold(3));
            session.Save("Mine");
        }

        string path = SaveOf(SaveKind.Own).Path;
        File.WriteAllText(path, "{\"cut off");
        Assert.NotNull(Assert.Single(Saves.All(), save => save.Path == path).Fault);
        using (GameSession before = GameSession.Open(game.Rules, path, Profile.Open(ProfilePath), Place)) Assert.Equal(0, before.Reading.Of(FortModule.Gold).Pieces);
        File.Delete(path + ".before");
        Assert.Throws<UnreadableSave>(() => GameSession.Open(game.Rules, path, Profile.Open(ProfilePath), Place));
    }

    /// <summary>The PC stopped after the old one was moved away, and before the new one took its place.</summary>
    [Fact]
    public void ASaveThatWasHalfSwappedIsStillFoundAndOpens()
    {
        Game game;
        using (GameSession session = Begin(out game))
        {
            session.Save("Mine");
            session.Do(new EarnGold(3));
            session.Save("Mine");
        }
        string path = SaveOf(SaveKind.Own).Path;
        File.Move(path, path + ".new");
        Assert.Equal(path, SaveOf(SaveKind.Own).Path);
        using (GameSession before = GameSession.Open(game.Rules, path, Profile.Open(ProfilePath), Place)) Assert.Equal(0, before.Reading.Of(FortModule.Gold).Pieces);
        Saves.Delete(SaveOf(SaveKind.Own));
        Assert.DoesNotContain(Saves.All(), save => save.Path == path);
    }

    /// <summary>It is whole; only the game has changed. An older one of it would open without a word, and weeks would be gone.</summary>
    [Fact]
    public void WhatContentLacksIsNotHealedWithAnOlderSave()
    {
        Rules poorer = new(Game.Files(("fort/buildings.json", """[{"key": "kitchen", "skill": "cooking", "seats": 2, "makes": "bread"}]""")), [new UnitsModule(), new FortModule(), new WorkModule(), new WeekModule(), new Gate()]);
        SessionPlace newer = Place with { Content = "content-2" };
        using (GameSession session = new(poorer, poorer.Start(1), new(), Profile.Open(ProfilePath), newer)) session.Save("Older");
        string older = SaveOf(SaveKind.Own).Path, before = Path.Combine(_folder, "older");
        File.Move(older, before);
        using (GameSession session = Begin(out _)) session.Save("Mine");
        string mine = SaveOf(SaveKind.Own).Path;
        File.Move(before, mine + ".before");
        Assert.Throws<SaveOfAnotherBuild>(() => GameSession.Open(poorer, mine, Profile.Open(ProfilePath), newer));
    }

    [Fact]
    public void ASaveThatNeedsSomethingContentNoLongerHasIsRefused()
    {
        using (GameSession session = Begin(out _)) session.Save("Mine");
        Rules poorer = new(Game.Files(("fort/buildings.json", """[{"key": "kitchen", "skill": "cooking", "seats": 2, "makes": "bread"}]""")), [new UnitsModule(), new FortModule(), new WorkModule(), new WeekModule(), new Gate()]);
        SessionPlace newer = Place with { Content = "content-2" };
        UnreadableSave refused = Assert.Throws<SaveOfAnotherBuild>(() => GameSession.Open(poorer, SaveOf(SaveKind.Own).Path, Profile.Open(ProfilePath), newer));
        Assert.Contains("fort/buildings/smithy", refused.Message);
    }

    [Fact]
    public void AFullDiskIsSaidAndTheGameGoesOn()
    {
        File.WriteAllText(Path.Combine(_folder, "saves"), "a file where the folder should be");
        using GameSession session = Begin(out _);
        session.Save("Mine");
        WaitFor(() => session.SaveFault is not null);
        Assert.Null(session.Do(new EarnGold(1)).Refused);
    }

    [Fact]
    public void TheProfileKeepsTheFirstTimeOfAllGamesAndLosesNothing()
    {
        using (GameSession first = Begin(out _)) PlayWeek(first);
        DateTimeOffset then = _clock.Now;
        using (GameSession second = Begin(out _, "The Others")) PlayWeek(second);
        ProfileEntry bread = Assert.Single(Profile.Open(ProfilePath).All);
        Assert.Equal(new("goods/bread", "The Mudlarks", 2, then), bread);

        File.WriteAllText(ProfilePath, "[{");
        File.WriteAllText(ProfilePath + ".before", "[]");
        Assert.Empty(Profile.Open(ProfilePath).All);
        Assert.True(File.Exists(ProfilePath + ".broken"));
    }

    /// <summary>D-1103 point 4653.</summary>
    [Fact]
    public void AProfileThatIsForgottenStaysEmptyAndNoOldCompanyBringsItBack()
    {
        Game game;
        using (GameSession first = Begin(out game)) PlayWeek(first);
        Profile profile = Profile.Open(ProfilePath);
        Assert.NotEmpty(profile.All);
        profile.Forget();
        Assert.Empty(profile.All);
        Assert.Empty(Profile.Open(ProfilePath).All);
        using (GameSession.Open(game.Rules, SaveOf(SaveKind.Now).Path, profile, Place)) { }
        Assert.Empty(Profile.Open(ProfilePath).All);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void AnErrorCanBePlayedAgainFromItsReport(bool isInWeek)
    {
        using GameSession session = Begin(out Game game);
        PlayWeek(session);
        session.Do(new EarnGold(4));
        Exception? broken = null;
        if (isInWeek)
        {
            session.BeginWeek(new Break());
            WaitFor(() => (broken = Record.Exception(() => session.Week)) is not null);
        }
        else broken = Record.Exception(() => session.Do(new Break()));

        ErrorReport report = ErrorReport.Read(session.Report(broken!));
        Assert.Contains("Broken on purpose.", report.Error);
        Assert.Equal(2, report.About.Game.Week);
        Assert.Equal("Broken on purpose.", Assert.Throws<InvalidOperationException>(() => report.PlayAgain(game.Rules)).Message);

        // What breaks next has nothing to do with it.
        Assert.Equal(4, ErrorReport.Read(session.Report(new InvalidOperationException("Another."))).PlayAgain(game.Rules).Of(FortModule.Gold).Pieces);

        // The game itself stands where it stood before the error.
        Assert.False(session.IsWeekPlaying);
        Assert.Equal(4, session.Reading.Of(FortModule.Gold).Pieces);
        Assert.Null(session.Do(new EarnGold(1)).Refused);
    }
}
