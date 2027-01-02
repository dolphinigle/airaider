using Misfits.Asks;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Quests;

public enum SaidWhen
{
    /// <summary>To the envoy, who has just told them what it is about.</summary>
    ToEnvoy,
    /// <summary>About the quest, or about themselves on it, before the first room. Each of them has something; the first two are heard.</summary>
    AsItStarts,
    BeforeRoom,
    AfterRoom,
    Home,
}

/// <param name="Room">Its number, from 0. None: it belongs to no room.</param>
public sealed record Spoken(SaidWhen When, int? Room, Remark Remark);

/// <summary>All that is said on a quest, in the order in which it is heard. It is only shown: nothing in the game hangs on it.</summary>
public sealed record Talk(Id<Quest>? Quest, Seq<Spoken> Lines)
{
    public static readonly Talk None = new(null, []);

    /// <summary>What the AI calls the foes. In a room without they have their written names.</summary>
    public Seq<FoesCalled> FoeNames { get; init; } = [];
}

/// <param name="Room">Its number, from 0.</param>
/// <param name="Names">In the order of the foes.</param>
public sealed record FoesCalled(int Room, Seq<string> Names);

/// <summary>What is asked about the talk on a quest. The quest itself is over by then.</summary>
public sealed record TalkOf(Id<Quest> Quest) : Whom;

public static class Talks
{
    /// <summary>Of the last quest somebody went on. It stays until the next squad could leave, since the player sees the quest only when the new week is there.</summary>
    public static Talk TalkNow(this Reading reading) => reading.Of(QuestState.Talk.Part);

    public static Seq<Spoken> SaidAt(this Talk talk, SaidWhen when, int? room = null) => talk.Lines.Where(line => line.When == when && line.Room == room).ToSeq();

    /// <summary>The moments whose lines this one of the planned squad could shout if they left as they are now.</summary>
    public static Seq<Key<Moment>> ShoutsOf(this Reading reading, Id<Unit> unit) =>
        reading.PlannedQuest() is { } quest ? Leaving.Shouts(reading, reading.SetOut(quest, reading.AsTheyLeave(quest, reading.PlanNow().Squad)), unit) : [];

    internal static void Add(Registry to)
    {
        to.Numbers<QuestTalk>("quests/talk");
        to.Check<QuestTalk>(Faults);
        to.Part(QuestState.Talk.Part);
        to.Whom<TalkOf>();
        to.Says<QuestTalkDealt>();
        to.Hear<Answered>((change, answered) =>
        {
            if (change.Now.RequestOf(answered.Request) is not { Dealt: QuestTalkDealt dealt } request) return;
            dealt.Take(change, request);
            change.CloseRequest(request.Id);
        });
    }

    internal static QuestTalk Telling(this Reading reading) => reading.The<QuestTalk>();

    /// <summary>Before a fight: what is said has the name of who waits there.</summary>
    internal static Key<Moment> Facing(Key<Fight.EnemyKind> foes, bool isBoss) => new($"{(isBoss ? "boss" : "foes")}/{foes}");

    /// <summary>At a check, by its skill: before it how likely it is to work, after it how it went.</summary>
    internal static Key<Moment> Trying(Key<Skill> skill, CheckWord word) => new($"check/{skill}/{word.ToString().ToLowerInvariant()}");

    /// <summary>It is known now how it went, and all the rest is said. The AI is asked for its own words for it: the quest is seen only when the whole week is worked out.</summary>
    internal static void Finish(Change change, Walk walk)
    {
        Reading now = change.Now;
        Dice dice = change.Dice("talk on the way", walk.Quest.Id.Number);
        Telling telling = new(now, dice, now.TalkNow());
        OnTheRoad.Tell(now, telling, dice, walk);
        Homecoming.Tell(now, telling, dice, walk);
        change.Set(QuestState.Talk, telling.Told);
        change.Ask(new TalkOf(walk.Quest.Id), QuestTalkDealt.About(change.Now, walk), standIn: []);
    }

    /// <summary>Nothing of the last quest is left.</summary>
    internal static void Clear(Change change)
    {
        if (change.Now.TalkNow() is not { Quest: { } quest }) return;
        change.CloseRequestsOf(new TalkOf(quest));
        change.Set(QuestState.Talk, Talk.None);
    }

    private static IEnumerable<string> Faults(Reading reading, QuestTalk talk)
    {
        foreach (Feat feat in Enum.GetValues<Feat>().Where(feat => talk.Feats.Count(one => one.Feat == feat) != 1)) yield return $"it needs one row for {feat}.";
        foreach (Country country in reading.Defs<Country>().Where(country => !talk.Envoys.ContainsKey(country.Key))) yield return $"nobody answers the envoy of {country.Key}.";
        IEnumerable<Key<Moment>> facing = reading.Defs<Fight.EnemyKind>().SelectMany(kind => new[] { Facing(kind.Key, isBoss: false), Facing(kind.Key, isBoss: true) });
        IEnumerable<Key<Moment>> trying = reading.Defs<Skill>().SelectMany(skill => Enum.GetValues<CheckWord>().Select(word => Trying(skill.Key, word)));
        foreach (Key<Moment> missing in facing.Concat(trying).Concat(Leaving.CalledAfterIt(reading)).Where(moment => reading.Find(moment) is null)) yield return $"there is no moment {missing}.";
    }
}

/// <summary>What somebody has in mind at a check: it will likely work, it is risky, it worked, it failed.</summary>
internal enum CheckWord { Likely, Risky, Worked, Failed }

/// <summary>Puts the talk together, and sees to it that nobody says the same twice.</summary>
internal sealed class Telling(Reading reading, Dice dice, Talk before)
{
    private readonly List<Spoken> _lines = [.. before.Lines];

    public Talk Told => before with { Lines = _lines.ToSeq() };

    public void Say(SaidWhen when, Id<Unit> by, Key<Moment> moment, Id<Unit>? about = null, int? room = null)
    {
        Remark remark = reading.Say(dice, by, moment, about);
        // The next of the same lines, so it is another one.
        int said = _lines.Count(line => line.Remark.Tongue == remark.Tongue && line.Remark.Moment == moment);
        if (said > 0) remark = remark with { Line = _lines.First(line => line.Remark.Tongue == remark.Tongue && line.Remark.Moment == moment).Remark.Line + said };
        _lines.Add(new(when, room, remark));
    }
}
