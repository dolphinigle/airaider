using System.Diagnostics;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.NewGame;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Session;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Week;

namespace Misfits.Player;

/// <summary>One company through its years. At the end of each the game is closed and opened again from its save, as the player does.</summary>
internal sealed class LongGame : IDisposable
{
    private static readonly TimeSpan LongestWeek = TimeSpan.FromMinutes(2);

    private readonly Rules _rules;
    private readonly SessionPlace _place;
    private readonly Profile _profile;
    private readonly Reached _reached;
    private readonly Random _random;
    private readonly Tally _tally = new();
    private readonly string _diary;
    private GameSession _session;

    /// <param name="from">A company that is played on. None: a new one.</param>
    public LongGame(Rules rules, SessionPlace place, Profile profile, int seed, Reached reached, GameState? from)
    {
        (_rules, _place, _profile, _reached, _random) = (rules, place, profile, reached, new(seed));
        // Beside its saves: what was done in which week.
        _diary = Path.Combine(Path.GetDirectoryName(place.SaveFolder)!, "diary.txt");
        _session = new(rules, from ?? Begun(rules, seed, reached), new(), profile, place);
    }

    private static GameState Begun(Rules rules, int seed, Reached reached)
    {
        GameState start = rules.Start((ulong)seed);
        // While it is chosen it lies on no disk, as in the app.
        foreach (Command command in new Command[] { new NewCompany(PlayedBefore.Nothing), new Begin() })
        {
            Result done = rules.Apply(rules.Read(start), command);
            if (done.Refused is { } no) throw new InvalidOperationException($"No company can begin: {no.Why.Key}");
            start = done.State;
            reached.Did(rules.Read(start), command, done.Facts);
        }
        return start;
    }

    /// <returns>What broke. None: nothing did.</returns>
    public string? Play(int years)
    {
        try
        {
            int all = years * _session.Reading.WeeksInYear();
            for (int week = 1; week <= all; week++)
            {
                PlanTheWeek();
                EndTheWeek();
                if (week % _session.Reading.WeeksInYear() != 0) continue;
                Say();
                OpenAgain();
            }
            return null;
        }
        catch (Exception fault) when (fault is not OutOfMemoryException)
        {
            return $"week {_session.Reading.Week()}: {(fault.InnerException ?? fault).Message}; to play it again: {_session.Report(fault)}";
        }
    }

    public void Dispose() => _session.Dispose();

    private void PlanTheWeek()
    {
        Reading now = _session.Reading;
        List<string> did = [$"Week {now.Week()}: {now.Held(Holdings.Gold).Whole} gold, {now.Mercs().Count} mercs, {now.Thralls().Count} thralls, {now.TierNow().Key}"];
        new Steward(new(_session, _reached, did.Add), _random).PlansTheWeek();
        File.AppendAllLines(_diary, did);
    }

    private void EndTheWeek()
    {
        EndWeek end = new();
        if (_session.BeginWeek(end) is { } no) throw new InvalidOperationException($"The week can't be ended: {no.Why.Key}");
        Stopwatch takes = Stopwatch.StartNew();
        Result? week;
        while ((week = _session.Week) is null)
        {
            if (takes.Elapsed > LongestWeek) throw new InvalidOperationException("The week doesn't end.");
            Thread.Sleep(1);
        }
        _tally.Week(takes.Elapsed, week.Facts);
        _reached.Did(_session.WeekReading, end, week.Facts);
        _reached.Stands(_session.WeekReading);
        _session.ArriveHome();
    }

    private void Say()
    {
        Reading now = _session.Reading;
        Console.WriteLine($"{now.CompanyName()}, year {now.Year(now.Week() - 1)}: {now.Mercs().Count} mercs, {now.Thralls().Count} thralls, {now.Captives().Count} captives, {now.Held(Holdings.Gold).Whole} gold, "
            + $"{now.TierNow().Key}, {now.Defs<Goal>().Count(goal => now.IsDone(goal.Key))} goals done; {_tally.Said()}");
        _tally.Clear();
    }

    /// <summary>The save it leaves has to open as the same game.</summary>
    private void OpenAgain()
    {
        byte[] before = _rules.Save(_session.Reading.State);
        _session.Dispose();
        FoundSave save = new Saves(_place.SaveFolder).All().Where(one => one.About is { Kind: SaveKind.Now }).MaxBy(one => one.About!.SavedAt) ?? throw new InvalidOperationException("It left no save.");
        _session = GameSession.Open(_rules, save.Path, _profile, _place);
        if (!before.AsSpan().SequenceEqual(_rules.Save(_session.Reading.State))) throw new InvalidOperationException("The save opened as another game.");
    }

    /// <summary>What a year was like, in one line.</summary>
    private sealed class Tally
    {
        private int _won, _lost;
        private TimeSpan _longest;

        public void Week(TimeSpan took, Seq<Fact> facts)
        {
            if (took > _longest) _longest = took;
            foreach (QuestEnded quest in facts.OfType<QuestEnded>()) _ = quest.Walk.IsWon ? _won++ : _lost++;
        }

        public string Said() => $"quests won {_won}, lost {_lost}; the longest week {_longest.TotalMilliseconds:0} ms";

        public void Clear() => (_won, _lost, _longest) = (0, 0, default);
    }
}
