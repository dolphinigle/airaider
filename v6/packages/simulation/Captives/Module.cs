using Misfits.Core;

namespace Misfits.Captives;

/// <summary>Captives in the pens, and what becomes of them.</summary>
public sealed class CaptivesModule : Module
{
    /// <summary>After the week's work, which makes it: who recovers is a week further, then captives become mercs and thralls. Before needs and wages, which the new ones have already.</summary>
    public static readonly Step ConversionsGoOn = new("captives are converted", change =>
    {
        Recovering.GoOn(change);
        Converting.ConvertAll(change);
    });

    /// <summary>After that: whoever was just converted takes no work.</summary>
    public static readonly Step TrainCaptives = new("captives are trained", Obeying.Train);

    public override void Add(Registry to)
    {
        to.Says<HoldsCaptives>();
        to.Says<TrainsCaptives>();
        to.Says<Become>();
        to.Content<Conversion>("captives/conversions");
        to.Content<RecoveryTime>("captives/recovery");
        to.Content<TraitInRecovery>("captives/traits");
        to.Numbers<CaptiveNumbers>("captives/numbers");
        ContentRules.Add(to);
        to.Part(CaptiveState.Captivity.Table);
        to.Part(CaptiveState.Recovery.Table);
        to.Part(CaptiveState.First.Part);
        to.Fact<ObedienceMoved>();
        to.Fact<CaptiveTrained>();
        to.Fact<Converted>();
        to.Fact<Recovered>();
        to.Fact<SentToPens>();
        Pens.Add(to);
        Obeying.Add(to);
        Converting.Add(to);
        Recovering.Add(to);
    }
}
