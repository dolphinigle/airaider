using System.Collections.Concurrent;
using Misfits.Asks;
using Misfits.Core;
using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Session.Tests;

/// <summary>What the game asks of the AI, through a server made up for it.</summary>
public sealed class PostTests : IDisposable
{
    private static readonly TimeSpan Patience = TimeSpan.FromSeconds(20);
    private static readonly WholeGame Subject = new();
    private readonly string _folder = Directory.CreateTempSubdirectory("misfits-post-").FullName;
    private readonly Clock _clock = new();
    private readonly Server _server = new();
    private readonly Game _game = new(new AsksModule(), new Kinds());
    private bool _isOn = true;

    private sealed class Clock : TimeProvider
    {
        public DateTimeOffset Now = new(2027, 1, 1, 12, 0, 0, TimeSpan.Zero);
        public override DateTimeOffset GetUtcNow() => Now;
    }

    private sealed record LineDealt(string About) : Dealt
    {
        public override AskSwitch Switch => AskSwitch.WhatPeopleSay;
        public override IEnumerable<Field> Form() => [Field.Text("line", 40)];
    }

    private sealed record PictureDealt(string Look) : Dealt
    {
        public override AskSwitch Switch => AskSwitch.Button;
        public override IEnumerable<Field> Form() => [Field.FileNumber("file")];
    }

    private sealed record AskLine(string About) : Command;
    private sealed record Someone(string Name) : Whom;
    private sealed record Paint(string Look) : Command;

    private sealed class Kinds : Module
    {
        public override void Add(Registry to)
        {
            to.Says<LineDealt>();
            to.Says<PictureDealt>();
            to.Whom<Someone>();
            to.Command<AskLine>((_, _) => null, (change, ask) => change.Ask(new Someone(ask.About), new LineDealt(ask.About), [new("line", Line.Of("test/written"))]));
            to.Command<Paint>((_, _) => null, (change, paint) => change.Ask(Subject, new PictureDealt(paint.Look), []));
            // Whatever a week makes is talked about.
            to.Hear<Made>((change, _) => change.Ask(Subject, new LineDealt("the week"), [new("line", Line.Of("test/written"))]));
        }
    }

    /// <summary>Answers at once, or when the test lets it.</summary>
    private sealed class Server : IAiServer
    {
        public readonly ConcurrentQueue<AiRequest> Sent = new();
        public Func<AiRequest, AiReply> Reply = _ => new(AiOutcome.Answered, [new("line", "Hello.")]);
        public TaskCompletionSource? Holds;

        public async Task<AiReply> Send(AiRequest request, CancellationToken stop)
        {
            Sent.Enqueue(request);
            if (Holds is { } holds) await holds.Task.WaitAsync(stop);
            return Reply(request);
        }
    }

    public void Dispose() => Directory.Delete(_folder, recursive: true);

    private SessionPlace Place => new(Path.Combine(_folder, "saves"), Path.Combine(_folder, "reports"), "0.6.0+test", "content-1", reading => new("The Mudlarks", reading.Of(WeekModule.Date).Week))
    {
        Clock = _clock,
        Ai = new(_server, Path.Combine(_folder, "outbox"), _ => _isOn),
    };

    private Profile Profile => Profile.Open(Path.Combine(_folder, "profile.json"));
    private GameSession Begin() => new(_game.Rules, _game.State, new(), Profile, Place);
    private GameSession OpenAgain() => GameSession.Open(_game.Rules, new Saves(Place.SaveFolder).All().Single(save => save.About?.Kind == SaveKind.Now).Path, Profile, Place);

    private static void Until(GameSession session, Func<bool> isSo) => Assert.True(SpinWait.SpinUntil(() =>
    {
        session.CollectAnswers();
        return isSo();
    }, Patience), "It never came.");

    private static Said Says(GameSession session, string about) => Assert.Single(session.Reading.TextOf<LineDealt>(new Someone(about), "line"));
    private static readonly Said Written = new Phrase(Line.Of("test/written")), Hello = new Word("Hello.");

    [Fact]
    public void AnAnswerComesIntoTheGame()
    {
        using GameSession session = Begin();
        session.Do(new AskLine("Ann"));
        Assert.Equal(Written, Says(session, "Ann"));
        Until(session, () => Says(session, "Ann") == Hello);
        AiRequest sent = Assert.Single(_server.Sent);
        Assert.Equal("LineDealt", sent.Kind);
        Assert.Contains("\"about\":\"Ann\"", sent.Dealt);
        Assert.DoesNotContain("Mudlarks", sent.ToString());
    }

    [Fact]
    public void TheRequestIsOnTheDiskBeforeItGoesOut()
    {
        string onDisk = "";
        _server.Reply = _ =>
        {
            onDisk = File.ReadAllText(Assert.Single(Directory.GetFiles(Path.Combine(_folder, "outbox"))));
            return new(AiOutcome.Answered, [new("line", "Hello.")]);
        };
        using GameSession session = Begin();
        session.Do(new AskLine("Ann"));
        Until(session, () => Says(session, "Ann") == Hello);
        Assert.Contains(_server.Sent.Single().Key, onDisk);
    }

    [Fact]
    public void ClosedWhileWaitingItIsAskedAgainWithTheSameKey()
    {
        _server.Holds = new();
        using (GameSession session = Begin())
        {
            session.Do(new AskLine("Ann"));
            Until(session, () => _server.Sent.Count == 1);
        }
        _server.Holds = null;
        using GameSession again = OpenAgain();
        Until(again, () => Says(again, "Ann") == Hello);
        Assert.Equal(2, _server.Sent.Count);
        Assert.Single(_server.Sent.Select(sent => sent.Key).Distinct());
    }

    [Fact]
    public void AnOlderSavePlayedTheSameWayFindsItsAnswerAndPlayedAnotherWayAsksAnew()
    {
        Begin().Dispose();
        string now = new Saves(Place.SaveFolder).All().Single().Path, kept = now + ".older";
        File.Copy(now, kept);
        foreach (string who in new[] { "Ann", "Ann", "Bob" })
        {
            File.Copy(kept, now, overwrite: true);
            using GameSession session = OpenAgain();
            session.Do(new AskLine(who));
            Assert.Equal(Written, Says(session, who));
            Until(session, () => Says(session, who) == Hello);
        }
        // Bob's has the same number as Ann's, but asks for something else.
        Assert.Equal(2, _server.Sent.Count);
        Assert.Equal(2, _server.Sent.Select(sent => sent.Key).Distinct().Count());
    }

    [Fact]
    public void TwoCompaniesOfOneNameNeverShareAnAnswer()
    {
        foreach (string who in new[] { "Ann", "Ann" })
        {
            using GameSession session = Begin();
            session.Do(new AskLine(who));
            Until(session, () => Says(session, who) == Hello);
        }
        Assert.Equal(2, _server.Sent.Select(sent => sent.Key).Distinct().Count());
    }

    [Theory]
    [InlineData(AiOutcome.Refused)]
    [InlineData(AiOutcome.Failed)]
    public void RefusedOrFailedWhatIsWrittenStands(AiOutcome outcome)
    {
        _server.Reply = _ => AiReply.Without(outcome);
        using GameSession session = Begin();
        session.Do(new AskLine("Ann"));
        Until(session, () => session.Reading.OpenRequests().Count == 0);
        Assert.Equal(Written, Says(session, "Ann"));
        Assert.Single(_server.Sent);
    }

    [Fact]
    public void AServerThatBreaksIsAFailureAndNoMore()
    {
        _server.Reply = _ => throw new InvalidOperationException("Broken on purpose.");
        using GameSession session = Begin();
        session.Do(new AskLine("Ann"));
        Until(session, () => session.Reading.OpenRequests().Count == 0);
        Assert.Equal(Written, Says(session, "Ann"));
    }

    [Fact]
    public void WithoutAConnectionItWaitsAndTriesAgain()
    {
        _server.Reply = _ => AiReply.Without(AiOutcome.NotNow);
        using GameSession session = Begin();
        session.Do(new AskLine("Ann"));
        long moment = 0;
        Until(session, () => _server.Sent.Count == 1 && (moment = session.Moment) > 1);
        for (int i = 0; i < 20; i++) session.CollectAnswers();
        Assert.Single(_server.Sent);
        _server.Reply = _ => new(AiOutcome.Answered, [new("line", "Hello.")]);
        Until(session, () =>
        {
            _clock.Now += TimeSpan.FromSeconds(31);
            return Says(session, "Ann") == Hello;
        });
        Assert.Single(_server.Sent.Select(sent => sent.Key).Distinct());
    }

    [Fact]
    public void SwitchedOffOnlyButtonsAreSent()
    {
        _isOn = false;
        _server.Reply = _ => new(AiOutcome.Answered, [new("file", "412")]);
        using GameSession session = Begin();
        session.Do(new AskLine("Ann"));
        session.Do(new Paint("red hair"));
        Until(session, () => session.Reading.TextOf<PictureDealt>(Subject, "file").Count == 1);
        Assert.Equal("PictureDealt", Assert.Single(_server.Sent).Kind);
        Assert.Equal(Written, Says(session, "Ann"));
    }

    [Fact]
    public void NoMoreThanFourAtOnce()
    {
        _server.Holds = new();
        using GameSession session = Begin();
        foreach (string who in new[] { "Ann", "Bob", "Cid", "Dag", "Eve", "Fay" }) session.Do(new AskLine(who));
        Until(session, () => _server.Sent.Count == 4);
        for (int i = 0; i < 20; i++) session.CollectAnswers();
        Assert.Equal(4, _server.Sent.Count);
        _server.Holds.SetResult();
        Until(session, () => session.Reading.OpenRequests().Count == 0);
        Assert.Equal(6, _server.Sent.Count);
    }

    [Fact]
    public void WhatIsShownNeverChanges()
    {
        _server.Holds = new();
        using GameSession session = Begin();
        session.Do(new AskLine("Ann"));
        Until(session, () => _server.Sent.Count == 1);
        Assert.True(session.IsWaitingFor(new Someone("Ann")));
        session.Shows(new Someone("Ann"));
        Assert.False(session.IsWaitingFor(new Someone("Ann")));
        long before = session.Moment;
        _server.Holds.SetResult();
        Assert.True(SpinWait.SpinUntil(() => session.Moment > before, Patience));
        session.CollectAnswers();
        Assert.Equal(Written, Says(session, "Ann"));
    }

    [Fact]
    public void WhileAWeekPlaysTheAnswersGoIntoTheWeekThatComes()
    {
        using (GameSession session = Begin())
        {
            session.Do(new GiveJob(Game.Ann, Game.Kitchen));
            Assert.Null(session.BeginWeek(new EndWeek()));
            Until(session, () => session.Week is not null && !_server.Sent.IsEmpty && !session.IsWaitingFor(Subject));
            Assert.Contains(session.Week!.Facts, fact => fact is Made);
            Assert.Empty(session.Reading.TextOf<LineDealt>(Subject, "line"));
            session.ArriveHome();
            Assert.Equal(Hello, Assert.Single(session.Reading.TextOf<LineDealt>(Subject, "line")));
        }
        using GameSession again = OpenAgain();
        Assert.Equal(Hello, Assert.Single(again.Reading.TextOf<LineDealt>(Subject, "line")));
    }

    [Fact]
    public void ACutOffLineCostsOnlyItself()
    {
        using (GameSession session = Begin())
        {
            session.Do(new AskLine("Ann"));
            Until(session, () => Says(session, "Ann") == Hello);
        }
        string outbox = Assert.Single(Directory.GetFiles(Path.Combine(_folder, "outbox")));
        string whole = File.ReadAllText(outbox);
        File.AppendAllText(outbox, "{\"key\":\"12ab");
        using (OpenAgain()) Assert.Equal(whole.Split('\n')[^2], File.ReadAllText(outbox).Trim());
    }

    [Fact]
    public void AnOutboxThatCannotBeReadHoldsNoGameUp()
    {
        using (GameSession session = Begin()) session.Do(new AskLine("Ann"));
        // A folder where the file should be: neither reading nor writing works.
        Directory.CreateDirectory(Path.Combine(_folder, "outbox", new Saves(Place.SaveFolder).All()[0].About!.Number + ".jsonl"));
        using GameSession again = OpenAgain();
        again.CollectAnswers();
        Assert.True(SpinWait.SpinUntil(() => again.SaveFault is not null, Patience));
        Assert.Equal(Written, Says(again, "Ann"));
        Assert.Empty(_server.Sent);
    }

    [Fact]
    public void AnswersNoSaveWantsGoAfterAMonth()
    {
        using (GameSession session = Begin())
        {
            session.Do(new AskLine("Ann"));
            Until(session, () => Says(session, "Ann") == Hello);
        }
        string outbox = Assert.Single(Directory.GetFiles(Path.Combine(_folder, "outbox")));
        _clock.Now += TimeSpan.FromDays(31);
        // Its save is as old as the answer and could still be played again from before it.
        using (OpenAgain()) Assert.NotEmpty(File.ReadAllText(outbox));
        _clock.Now += TimeSpan.FromDays(31);
        using (OpenAgain()) Assert.Empty(File.ReadAllText(outbox));
    }
}
