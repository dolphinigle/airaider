using System.Security.Cryptography;
using System.Text.Json;
using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Session;

/// <summary>Where a session keeps its files, and what it is called in them.</summary>
/// <param name="AboutOf">What a list of saves tells of a game: only the modules know it.</param>
public sealed record SessionPlace(string SaveFolder, string ReportFolder, string Build, string Content, Func<Reading, AboutGame> AboutOf)
{
    public Seq<ProfileRule> ProfileRules { get; init; } = [];
    public string? Scenario { get; init; }
    /// <summary>None: nothing is asked of the AI.</summary>
    public AiPlace? Ai { get; init; }
    public TimeProvider Clock { get; init; } = TimeProvider.System;
}

/// <summary>
/// One open game. Commands go in one after the other on the caller's thread; what is slow (a chance, a week, a save) runs beside it. The picture
/// game and the text game both use this and nothing below it.
/// </summary>
public sealed class GameSession : IDisposable
{
    /// <summary>A crash costs no more than this.</summary>
    private static readonly TimeSpan SavedAtLeastEvery = TimeSpan.FromMinutes(1);

    private const int LettersOfNumber = 32;

    private readonly Rules _rules;
    private readonly SessionPlace _place;
    private readonly Profile _profile;
    private readonly Saves _saves;
    private readonly Answers _answers;
    private readonly Post? _post;
    private readonly Worker _worker = new("weeks and saves");
    private readonly Reading _weekReading;
    private readonly List<Command> _sinceWeekStart = [];
    private GameState _weekStart;
    private Command? _underWay;
    private DateTimeOffset _savedAt;
    private WeekUnderWay? _week;
    private volatile Exception? _saveFault;
    private long _moment;

    /// <summary>A new game.</summary>
    public GameSession(Rules rules, GameState start, Desk desk, Profile profile, SessionPlace place)
        : this(rules, start, RandomNumberGenerator.GetHexString(LettersOfNumber, lowercase: true), desk, profile, place) { }

    private GameSession(Rules rules, GameState start, string number, Desk desk, Profile profile, SessionPlace place)
    {
        (_rules, _place, _profile, Number, Desk) = (rules, place, profile, number, desk);
        _saves = new(place.SaveFolder);
        _weekStart = start;
        _weekReading = rules.Read(start);
        _answers = new(rules, start, () => Interlocked.Increment(ref _moment));
        Reading = rules.Read(start);
        _savedAt = place.Clock.GetUtcNow();
        if (place.Ai is { } ai)
            _post = new(ai, number, place.Clock, _saves.OldestOf(number), rules.Form, OnDisk, () => Interlocked.Increment(ref _moment));
    }

    /// <summary>It stays when the company gets another name.</summary>
    public string Number { get; }
    public string Company => _place.AboutOf(Reading).Company;
    /// <summary>For the screens, on the caller's thread. What is quick is read here.</summary>
    public Reading Reading { get; }
    public Desk Desk { get; }
    /// <summary>Another number than last time: something may look different now. A screen asks for it once a picture.</summary>
    public long Moment => Interlocked.Read(ref _moment);
    /// <summary>A week has begun and the player isn't back on the fort yet. Nothing else can be done or saved meanwhile.</summary>
    public bool IsWeekPlaying => _week is not null;
    /// <summary>Why the last save didn't reach the disk (it is full, say), or nothing.</summary>
    public string? SaveFault => _saveFault?.Message;

    /// <exception cref="UnreadableSave">It is damaged, or from a build this one doesn't understand.</exception>
    public static GameSession Open(Rules rules, string path, Profile profile, SessionPlace place) => Saves.Open(path, file =>
    {
        (AboutSave about, Desk desk, ReadOnlyMemory<byte> written) = SaveFile.Read(file);
        if (about.Scenario != place.Scenario) throw new InvalidOperationException($"This save belongs to the scenario '{about.Scenario}'; its rules must be read first.");
        GameState state = rules.Load(written);
        // Other content than it was played with: then every key in it must still lead somewhere, or the game would break in the middle.
        if (about.Content != place.Content && ContentCheck.DeadKeysIn(rules, state).FirstOrDefault() is { } dead) throw new SaveOfAnotherBuild($"The save needs something that is gone: {dead}");
        return new GameSession(rules, state, about.Number, desk, profile, place);
    });

    public Result Do(Command command)
    {
        if (IsWeekPlaying) return new(Reading.State, Refusal.Because("session/week-is-playing"), []);
        _underWay = command;
        Result result = _rules.Apply(Reading, command);
        _underWay = null;
        if (result.Refused is not null) return result;
        Accept(command, result);
        if (_place.Clock.GetUtcNow() - _savedAt >= SavedAtLeastEvery) Write(SaveKind.Now, Company);
        return result;
    }

    /// <summary>
    /// Once a picture: sends to the AI what the game asks for, and gives the game what has been answered. While a week plays, that goes into the week that is
    /// already worked out: its requests are the ones the player sees next.
    /// </summary>
    public void CollectAnswers()
    {
        if (_post is null || Newest is not { } newest) return;
        foreach (Command come in _post.Collect(newest.OpenRequests())) Give(come);
    }

    /// <summary>Whether something about these is still being asked for. A screen may wait for it a few seconds before it shows them.</summary>
    public bool IsWaitingFor(params IEnumerable<Whom> subjects) => _post is not null && Newest?.WaitingFor(subjects).Count > 0;

    /// <summary>These are shown from now on: what isn't answered yet comes too late, so nothing the player has seen ever changes.</summary>
    public void Shows(params IEnumerable<Whom> subjects)
    {
        foreach (Request late in Newest?.WaitingFor(subjects) ?? []) Give(new DropRequest(late.Id));
    }

    // While a week is being worked out there is nothing to ask for.
    private Reading? Newest => _week is null ? Reading : _week.Result is null ? null : _weekReading;

    private void Give(Command command)
    {
        if (_week is null)
        {
            Do(command);
            return;
        }
        Result result = _rules.Apply(_weekReading, command);
        if (result.Refused is not null) return;
        _week.Later.Add((command, result));
        _week.Result = _week.Result! with { State = result.State };
        Interlocked.Increment(ref _moment);
    }

    /// <summary>For what is slow, such as a success chance. Never waits.</summary>
    public Answer<T> Ask<TKey, T>(Derived<TKey, T> what, TKey key) where TKey : notnull => _answers.To(what, key);

    /// <summary>
    /// Begins the week: it is worked out whole, beside the game, while the screens go on showing the state before it. First that state is saved, so
    /// whoever closes the game meanwhile sees the same week end the same way.
    /// </summary>
    public Refusal? BeginWeek(Command endWeek)
    {
        if (IsWeekPlaying) return Refusal.Because("session/week-is-playing");
        if (Reading.Refuse(endWeek) is { } no) return no;
        Write(SaveKind.Now, Company);
        _underWay = endWeek;
        WeekUnderWay week = _week = new(endWeek);
        GameState before = Reading.State;
        _worker.Do(() =>
        {
            _weekReading.MoveTo(before);
            try
            {
                Result result = _rules.Apply(_weekReading, endWeek);
                // Before it is given out: from then on the reading belongs to the caller.
                _weekReading.DropUnused();
                week.Result = result;
            }
            catch (Exception fault) { week.Fault = fault; }
            Interlocked.Increment(ref _moment);
        });
        return null;
    }

    /// <summary>What happened in the week, once it is worked out: the playback shows it. Nothing until then.</summary>
    public Result? Week
    {
        get
        {
            if (_week?.Fault is { } fault)
            {
                _week = null;
                throw new InvalidOperationException("The week can't be played.", fault);
            }
            return _week?.Result;
        }
    }

    /// <summary>The game as it is once the week is over, beside <see cref="Reading"/>, which still shows it as it was. Only while <see cref="Week"/> is there.</summary>
    public Reading WeekReading => _week is { Result: not null } ? _weekReading : throw new InvalidOperationException("No week has ended.");

    /// <summary>The player is back on the fort: only now does the new state become the game.</summary>
    public void ArriveHome()
    {
        if (_week is not { Result: { } result } week) throw new InvalidOperationException("No week has ended.");
        _week = null;
        _underWay = null;
        Reading.MoveTo(result.State);
        Accept(week.Command, result);
        foreach ((Command later, Result came) in week.Later) Accept(later, came with { State = result.State });
        BeginLog();
        Reading.DropUnused();
        _answers.DropUnused();
        Write(SaveKind.Now, Company);
        Write(SaveKind.WeekStart, Company);
    }

    /// <summary>The player's own save. Refused while a week plays.</summary>
    public Refusal? Save(string title)
    {
        if (IsWeekPlaying) return Refusal.Because("session/week-is-playing");
        Write(SaveKind.Own, title);
        return null;
    }

    /// <summary>Puts down all it takes to play this error again, and says where.</summary>
    public string Report(Exception error)
    {
        string path = new ErrorReport(
            About(SaveKind.Now, Company, _rules.Read(_weekStart)), error.ToString(), _rules.Save(_weekStart), JsonSerializer.Serialize(CommandsToReport(), _rules.Form)).Write(_place.ReportFolder);
        // The game goes on without it: the next error is another.
        if (!IsWeekPlaying) _underWay = null;
        return path;
    }

    /// <summary>Leaves the game, which is saved. In the middle of a week the save from before it stands: that week ends the same way again.</summary>
    public void Dispose()
    {
        if (!IsWeekPlaying) Write(SaveKind.Now, Company);
        _answers.Dispose();
        _post?.Dispose();
        _worker.Dispose();
    }

    private void Accept(Command command, Result result)
    {
        _sinceWeekStart.Add(command);
        _answers.MoveTo(result.State);
        Interlocked.Increment(ref _moment);
        // Asked only when a fact enters something: most don't.
        AboutGame? now = null;
        bool isNew = false;
        foreach (Fact fact in result.Facts)
            foreach (ProfileRule rule in _place.ProfileRules)
                if (rule.Fact == fact.GetType())
                    foreach (string what in rule.Enters(Reading, fact))
                    {
                        now ??= _place.AboutOf(Reading);
                        isNew |= _profile.Enter(new(what, now.Company, now.Week, _place.Clock.GetUtcNow()) { With = rule.With(Reading, fact) });
                    }
        if (isNew) WriteProfile();
    }

    /// <summary>Something of the player's own goes into the profile, which no fact tells: what they have looked at.</summary>
    public void Enter(Seq<string> whats)
    {
        AboutGame now = _place.AboutOf(Reading);
        bool isNew = false;
        foreach (string what in whats) isNew |= _profile.Enter(new(what, now.Company, now.Week, _place.Clock.GetUtcNow()));
        if (isNew) WriteProfile();
    }

    private void WriteProfile()
    {
        byte[] written = _profile.Written();
        OnDisk(() => _profile.Write(written));
    }

    /// <summary>A command that broke is the one worth knowing.</summary>
    private Seq<Command> CommandsToReport() => _underWay is { } broken ? [.. _sinceWeekStart, broken] : _sinceWeekStart.ToSeq();

    private void BeginLog()
    {
        _weekStart = Reading.State;
        _sinceWeekStart.Clear();
    }

    private void Write(SaveKind kind, string title)
    {
        if (kind == SaveKind.Now) _savedAt = _place.Clock.GetUtcNow();
        GameState state = Reading.State;
        AboutSave about = About(kind, title, Reading);
        byte[] desk = SaveFile.Of(Desk);
        OnDisk(() =>
        {
            SaveFile.Write(_saves.PathOf(about), about, desk, _rules.Save(state));
            if (kind == SaveKind.WeekStart) _saves.DropOldWeekStarts(about);
        });
    }

    private void OnDisk(Action write) => _worker.Do(() =>
    {
        try
        {
            write();
            _saveFault = null;
        }
        catch (Exception fault) when (fault is IOException or UnauthorizedAccessException)
        {
            _saveFault = fault;
            Interlocked.Increment(ref _moment);
        }
    });

    private AboutSave About(SaveKind kind, string title, Reading game) =>
        new(_place.Build, _place.Content, _place.AboutOf(game), Number, title, kind, _place.Clock.GetUtcNow(), _place.Scenario);

    private sealed class WeekUnderWay(Command command)
    {
        public Command Command => command;
        public volatile Result? Result;
        public volatile Exception? Fault;
        /// <summary>What the AI answered since.</summary>
        public List<(Command Command, Result Result)> Later { get; } = [];
    }
}
