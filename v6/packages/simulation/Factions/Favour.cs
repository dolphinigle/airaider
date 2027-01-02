using Misfits.Core;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.Stock;

namespace Misfits.Factions;

/// <summary>While its building stands, factions send envoys and favour moves.</summary>
public sealed record MeetsFactions : Ability;

/// <summary>How much each faction likes us, and what comes and goes of it.</summary>
public static class Favour
{
    private const string Holding = "favour/";
    private static readonly Line Fades = Line.Of("factions/fades");

    private static readonly Derived<TheGame, Seq<FavourStep>> Ladder = new("steps of favour", (reading, _) => reading.Defs<FavourStep>().OrderBy(step => step.From ?? new(long.MinValue)).ToSeq());

    public static bool FactionsAreOpen(this Reading reading) => reading.Able<MeetsFactions>().Count > 0;

    /// <summary>Under this name it lies with everything else there is an amount of.</summary>
    public static Holding HoldingOf(Key<Faction> faction) => new(Holding + faction.Name);

    public static Amount FavourOf(this Reading reading, Key<Faction> faction) => reading.Held(HoldingOf(faction));

    /// <summary>From the lowest up.</summary>
    public static Seq<FavourStep> Steps(this Reading reading) => reading.Get(Ladder);

    public static FavourStep StepOf(this Reading reading, Key<Faction> faction) => reading.StepAt(reading.FavourOf(faction));

    public static FavourStep? NextStepOf(this Reading reading, Key<Faction> faction) => reading.Steps().FirstOrDefault(step => step.From > reading.FavourOf(faction));

    /// <summary>"Shieldmate": each faction has its own words for the higher ones.</summary>
    public static Line NameOf(this Reading reading, Key<Faction> faction, Key<FavourStep> step) => reading.WordOf(step, reading.Def(step).NamedBy.Contains(faction) ? faction.Name : "name");

    /// <summary>Of the people of that country.</summary>
    public static Key<Faction> FactionOf(this Reading reading, Key<Country> country) => reading.Defs<Faction>().Single(faction => faction.Country == country).Key;

    /// <summary>What the clips of an envoy are called. None: nobody has spoken for them yet.</summary>
    public static string? VoiceOf(this Reading reading, Envoy envoy) => reading.Defs<EnvoyVoice>().FirstOrDefault(voice => voice.Faction == envoy.Faction && voice.Gender == envoy.Gender)?.Voice;

    /// <summary>They like us so little that they may come for what we owe.</summary>
    public static bool IsInDebtTo(this Reading reading, Key<Faction> faction) => reading.StepOf(faction).From is null;

    /// <summary>And it has said what comes of that.</summary>
    public static bool MayCollect(this Reading reading, Key<Faction> faction) => reading.FactionsAreOpen() && reading.BondWith(faction).MayRaid && reading.IsInDebtTo(faction);

    /// <summary>What would fade this week of so much favour. A little always stays, and a debt stays as it is.</summary>
    public static Amount FadesOf(this Reading reading, Amount favour)
    {
        Amount stays = reading.The<FactionNumbers>().Decay[0].At;
        return favour <= stays ? Amount.Zero : reading.DecayAt(favour) is var goes && goes < favour - stays ? goes : favour - stays;
    }

    /// <summary>Before anybody can be met nothing moves.</summary>
    public static void AddFavour(this Change change, Key<Faction> faction, Amount by, Line why)
    {
        if (!change.Now.FactionsAreOpen()) return;
        if (by >= Amount.Zero) change.Gain(HoldingOf(faction), by, why);
        else change.Owe(HoldingOf(faction), -by, why);
    }

    internal static FavourStep StepAt(this Reading reading, Amount favour) => reading.Steps().Last(step => step.From is not { } from || favour >= from);

    /// <summary>By the curve alone.</summary>
    internal static Amount DecayAt(this Reading reading, Amount favour)
    {
        Seq<DecayPoint> curve = reading.The<FactionNumbers>().Decay;
        int after = 0;
        while (after < curve.Count && curve[after].At <= favour) after++;
        if (after == 0) return Amount.Zero;
        DecayPoint from = curve[after - 1];
        if (after == curve.Count) return from.Goes;
        DecayPoint to = curve[after];
        return from.Goes + new Amount(Rounding.Divide((Int128)(favour - from.At).Hundredths * (to.Goes - from.Goes).Hundredths, (to.At - from.At).Hundredths));
    }

    /// <summary>In gold, a point of it.</summary>
    internal static Amount Worth(Reading reading) => reading.The<StockNumbers>().GoldForWork * reading.The<FactionNumbers>().WorkForFavour;

    internal static HoldingKind? KindOf(Reading reading, Holding what) =>
        what.Name.StartsWith(Holding, StringComparison.Ordinal) && reading.Find(new Key<Faction>(what.Name[Holding.Length..])) is { } faction
            ? new(Line.Of("factions/favour-of", ("faction", reading.NameOf(faction.Key))), Worth(reading))
            : null;

    internal static void Fade(Change change)
    {
        if (!change.Now.FactionsAreOpen()) return;
        foreach (Faction faction in change.Now.Defs<Faction>())
            if (change.Now.FadesOf(change.Now.FavourOf(faction.Key)) is var goes && goes > Amount.Zero) change.AddFavour(faction.Key, -goes, Fades);
    }
}
