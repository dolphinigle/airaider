using Misfits.Core;
using Misfits.Items;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;

namespace Misfits.Fight.Tests;

/// <summary>Luck as a test wants it: when each foe first acts, and who always hits critically.</summary>
internal sealed class GivenLuck(params Time[] first) : Luck
{
    internal override Time FirstAct(Who foe, Time longest) => first[foe.Number];
    internal override Share Critical(Who who, Share chance) => chance >= Share.All ? Share.All : Share.None;
}

/// <summary>Fights with round numbers, and what happens in them in few words.</summary>
internal static class Fights
{
    // Test classes run side by side, and a game is for one at a time.
    private static readonly ThreadLocal<TestGame> Own = new(() => Company.New());
    public static TestGame Game => Own.Value!;

    public const string Squad1 = "S1", Squad2 = "S2", Squad3 = "S3", Foe1 = "F1", Foe2 = "F2", Foe3 = "F3";

    /// <summary>A wizard, for whom it makes no difference where they stand.</summary>
    public static Fighter Ours(double hit = 100, double hp = 1000, double most = 0, double damage = 50, int cooldown = 2000, string move = "attack", string of = "magic", string? item = null, params string[] mods) =>
        new(new Id<Unit>(1), new(of), Much(hp), Much(Math.Max(hp, most)), Much(hit), Much(damage), new(cooldown), Share.None, new(move), Mods(mods), new("physical")) { Item = item is null ? null : new Key<BattleItem>(item) };

    public static Foe Theirs(double hit = 0, double hp = 1000, int cooldown = 2000, string move = "attack", Rank rank = Rank.Normal, params string[] mods) =>
        new(new("balanced-fighter"), rank, new(move), Mods(mods), [], Much(hp), Much(hit), new(cooldown));

    /// <summary>Against bandits, who are weak to nothing. Foes first act after 1.2 s, all of them.</summary>
    public static BattleRecord Fought(Fighter[] squad, Foe[] foes, string[]? mods = null, string kind = "bandits", int first = 1200, string difficulty = "easy", int level = 1) =>
        Game.Now.Fight(BoutOf(squad, foes, mods, kind, difficulty, level), new GivenLuck([.. foes.Select(_ => new Time(first))]));

    public static Bout BoutOf(Fighter[] squad, Foe[] foes, string[]? mods = null, string kind = "bandits", string difficulty = "easy", int level = 1) =>
        new(squad.ToSeq(), foes.ToSeq(), new(kind), new(difficulty), level) { Mods = (mods ?? []).Select(mod => new Key<FoeMod>(mod)).ToSeq() };

    /// <summary>What happened until then, one text a blow: "1.4 S2: F1 -85, F2 -40, F1 later by 0.2".</summary>
    public static string[] Told(this BattleRecord record, double from = 0, double until = 240) =>
        [.. record.Blows.Where(blow => blow.At >= Seconds(from) && blow.At <= Seconds(until)).Select(blow => $"{At(blow.At)} {What(blow)}")];

    /// <summary>What this one did so often, each time in one text with what it led to.</summary>
    public static string ActsOf(this BattleRecord record, string who, int count) => string.Join(" | ", record.Blows.OfType<Acted>().Where(act => Name(act.By) == who).Take(count)
        .Select(act => string.Join(", ", record.Blows.Where(blow => blow.At == act.At && (blow == act || blow is Healed { By: { } by } && by == act.By || blow is Shielded shield && shield.By == act.By)).Select(blow => What(blow)[$"{who}: ".Length..]))));

    public static Time Seconds(double seconds) => new((int)Math.Round(seconds * 1000));
    private static Amount Much(double howMuch) => Company.Much(howMuch);
    private static Seq<Key<Mod>> Mods(string[] mods) => mods.Select(mod => new Key<Mod>(mod)).ToSeq();

    private static string What(Blow blow) => blow switch
    {
        Began began => string.Join(", ", began.All.Select(one => $"{Name(one.Who)} {one.Hp}/{one.MaxHp}")),
        ModBroken broken => $"{Name(broken.By)}: {broken.Mod} {(broken.IsGone ? "gone" : "less")}",
        Acted act => $"{Name(act.By)}: {string.Join(", ", act.Struck.Select(StruckText).Concat(act.Does.Select(DoneText)))}",
        Healed heal => $"{(heal.By is { } by ? $"{Name(by)}: " : "")}{Name(heal.Who)} +{heal.Hp}",
        Shielded shield => $"{Name(shield.By)}: {Name(shield.Who)} blocks {shield.Block}",
        Ticked tick => $"{Name(tick.Who)} hurts {tick.Damage} by {Name(tick.By)}",
        StruckBack back => $"{Name(back.Who)} -{back.Damage} back by {Name(back.By)}",
        Fell fell => $"{Name(fell.Who)} falls by {Name(fell.By)}",
        Rose rose => $"{Name(rose.Who)} rises with {rose.Hp}",
        StoodUp stood => $"{Name(stood.Who)} stands up with {stood.Hp}",
        BombThrown bomb => $"{Name(bomb.By)} bomb: {string.Join(", ", bomb.Struck.Select(StruckText))}",
        ClockStarted => "harder from now",
        _ => throw new InvalidOperationException($"Nothing is said of {blow}."),
    };

    private static string StruckText(Struck struck) => $"{Name(struck.Who)} -{struck.Damage}{(struck.Blocked > Amount.Zero ? $" (blocked {struck.Blocked})" : "")}";

    private static string DoneText(Done done) => $"{Name(done.To)} " + done switch
    {
        Pushed push => $"later by {At(push.By)}",
        Hurried hurry => $"sooner by {At(hurry.By)}",
        Weakened weak => $"weaker by {Percent(weak.By)} for {At(weak.For)}",
        Marked mark => $"marked by {Percent(mark.By)} for {At(mark.For)}",
        Strengthened strong => $"stronger by {Percent(strong.By)} for {At(strong.For)}",
        Poisoned poison => $"poisoned by {poison.InAll} for {poison.Seconds}",
        Braced brace => $"braced by {Percent(brace.By)}",
        Bristled => "bristles",
        _ => throw new InvalidOperationException($"Nothing is said of {done}."),
    };

    private static string Name(Who who) => $"{(who.Side == Side.Squad ? "S" : "F")}{who.Number + 1}";
    private static string Percent(Share share) => FormattableString.Invariant($"{share.Parts / (double)Share.Percent(1).Parts:0.#}%");
    private static string At(Time time) => FormattableString.Invariant($"{time.Milliseconds / 1000.0:0.0##}");
}
