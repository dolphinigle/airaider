using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Prestige;

/// <summary>
/// Prestige is never saved up: it is what the fort's work gives in a week, counted anew. First it pays what it reaches, then too little of it costs
/// Morale and Terror, so this week's gain helps before anybody loses anything.
/// </summary>
public static class Counting
{
    /// <summary>Weeks with too little Prestige that still cost nothing.</summary>
    public static int GraceLeft(this Reading reading) => reading.The<PrestigeNumbers>().GraceWeeks - reading.Of(PrestigeState.Renown.Part).GraceUsed;

    /// <summary>Weeks until one of them comes back. None: they are all there.</summary>
    public static int? GraceBackIn(this Reading reading) => reading.Of(PrestigeState.Renown.Part).GraceUsed == 0 ? null : reading.The<PrestigeNumbers>().GraceBackEvery is var every ? every - reading.Week() % every : null;

    /// <summary>What there would be if nobody were away.</summary>
    public static Amount PrestigeAtHome(this Reading reading) => reading.Of(PrestigeState.Renown.Part).AtHome;

    /// <summary>Once the fort has worked.</summary>
    internal static void CountTheWeek(Change change) => Count(change, isWeek: true);

    /// <summary>While the player plans: what can't wait for the week's end. No week of grace comes or goes.</summary>
    internal static void CountNow(Change change) => Count(change, isWeek: false);

    /// <summary>More of it is in use than is there: everybody is ashamed.</summary>
    internal static IEnumerable<Bonus> Give(Reading reading, Stat stat)
    {
        Standing? whose = stat == NeedsModule.Morale ? Standing.Merc : stat == NeedsModule.Terror ? Standing.Thrall : null;
        return whose is { } standing && reading.Of(PrestigeState.Renown.Part).Covered is var covered && covered != Share.All
            ? [new Bonus(Line.Of("prestige/too-little"), new AllOf(standing)) { Times = covered }] : [];
    }

    private static void Count(Change change, bool isWeek)
    {
        Amount before = change.Now.Held(Holdings.Prestige), limit = change.Now.ManpowerLimit().Total;
        Tier was = change.Now.TierNow();
        Seq<PrestigeFrom> from = Sources(change.Now, change.Now.Output).ToSeq();
        Amount held = Together(from), atHome = Together(Sources(change.Now, change.Now.OutputAtHome));
        change.SetHeld(Holdings.Prestige, held);
        change.Set(PrestigeState.Renown, change.Now.Of(PrestigeState.Renown.Part) with { AtHome = atHome > held ? atHome : held });
        change.Tell(new PrestigeCounted(held, before, change.Now.InUse(Holdings.Prestige), from));
        Tier best = change.Now.BestTier();
        change.PayRungs();
        if (isWeek) SeeWhetherItIsEnough(change);
        TellOfTier(change, was, best);
        if (change.Now.ManpowerLimit().Total is var now && now != limit) change.Tell(new ManpowerLimitMoved(limit, now));
    }

    private static IEnumerable<PrestigeFrom> Sources(Reading reading, Func<Key<BuildingKind>, Amount> output)
    {
        Share forWork = reading.The<PrestigeNumbers>().ForWork.AsShare();
        return reading.Able<GivesPrestige>().Select(one => new PrestigeFrom(one.Building.Kind, one.Ability.ByTier[one.Building.Tier - 1]))
            .Concat(reading.Able<EarnsPrestige>().Select(one => new PrestigeFrom(one.Building.Kind, output(one.Building.Kind) * forWork)).Where(one => one.Amount > Amount.Zero));
    }

    /// <summary>What a building gives with so much output: of its own, and for its work.</summary>
    public static Amount PrestigeOf(this Reading reading, Key<BuildingKind> building, Amount output) =>
        Sources(reading, _ => output).Where(one => one.Building == building).Aggregate(Amount.Zero, (sum, one) => sum + one.Amount);

    private static Amount Together(IEnumerable<PrestigeFrom> from) => new(Rounding.DownToWhole(from.Sum(one => one.Amount.Hundredths), 1).Hundredths);

    private static void SeeWhetherItIsEnough(Change change)
    {
        PrestigeNumbers numbers = change.Now.The<PrestigeNumbers>();
        Renown renown = change.Now.Of(PrestigeState.Renown.Part);
        int used = Math.Max(0, renown.GraceUsed - (change.Now.Week() % numbers.GraceBackEvery == 0 ? 1 : 0));
        Amount missing = change.Now.InUse(Holdings.Prestige) - change.Now.Held(Holdings.Prestige);
        bool isShort = missing > Amount.Zero || change.Now.CarriesFewer(), onGrace = isShort && used < numbers.GraceWeeks;
        change.Set(PrestigeState.Renown, renown with { GraceUsed = onGrace ? used + 1 : used, OnGrace = onGrace, Covered = onGrace ? Share.All : change.Now.HeldShare(Holdings.Prestige) });
        if (isShort) change.Tell(new PrestigeShort(missing > Amount.Zero ? missing : Amount.Zero, change.Now.Of(PrestigeState.Renown.Part).Covered, onGrace, change.Now.GraceLeft()));
    }

    /// <summary>Of a tier that was never reached before its own fact has told.</summary>
    private static void TellOfTier(Change change, Tier was, Tier best)
    {
        Tier now = change.Now.TierNow();
        if (now.Order < was.Order) change.Tell(new TierLost(was.Key, now.Key));
        else if (now.Order > was.Order && now.Order <= best.Order) change.Tell(new TierRegained(was.Key, now.Key));
    }
}
