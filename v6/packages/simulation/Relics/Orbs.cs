using Misfits.Core;
using Misfits.Fort;
using Misfits.Items;

namespace Misfits.Relics;

public sealed record AtRelic(Id<Relic> Relic) : UseTarget;

/// <summary>An orb: it changes what a relic of no more stars than its own can do. Who carries it, its stars and its value stay.</summary>
public abstract record UseOnRelic : Use
{
    public sealed override bool IsOpen(Reading reading) => reading.Able<OpensRelics>().Count > 0;

    public sealed override IEnumerable<UseTarget> Targets(Reading reading, Item item) => reading.Relics().Select(relic => new AtRelic(relic.Id));

    public sealed override Refusal? WhyNot(Reading reading, Item item, UseTarget on)
    {
        if (on is not AtRelic at) return Refusal.Because("items/not-on-this");
        if (Wearing.WhyUnknown(reading, at.Relic) is { } no) return no;
        Relic relic = reading.Relic(at.Relic);
        return relic.Star > item.Star ? Refusal.Because("relics/orb-too-weak", ("star", item.Star!.Value.ToString())) : WhyNotThis(reading, relic);
    }

    public sealed override void Run(Change change, Dice dice, Item item, UseTarget on)
    {
        Relic before = change.Now.Relic(((AtRelic)on).Relic), after = Changed(change.Now, dice, before);
        change.Put(RelicState.Relics, after.Id, after);
        change.Tell(new RelicChanged(before, after));
    }

    protected virtual Refusal? WhyNotThis(Reading reading, Relic relic) => null;
    protected abstract Relic Changed(Reading reading, Dice dice, Relic relic);
}

/// <summary>As many effects as it had, all dealt again. It becomes another thing.</summary>
public sealed record RerollsRelic : UseOnRelic
{
    public override IEnumerable<May> MayCome(Reading reading, Item item, UseTarget on) =>
        [new(Line.Of("relics/new-effects", ("many", Amount.Of(reading.Relic(((AtRelic)on).Relic).Effects.Count))), Share.All)];

    protected override Relic Changed(Reading reading, Dice dice, Relic relic)
    {
        Seq<OwnEffect> effects = reading.DealEffects(dice, relic.Star, relic.Value, relic.Effects.Count);
        return relic with { Effects = effects, Thing = reading.DealThing(dice, effects, instead: relic.Thing) };
    }
}

/// <summary>One effect more, where a place is free. It stays the thing it is.</summary>
public sealed record ExaltsRelic : UseOnRelic
{
    public override IEnumerable<May> MayCome(Reading reading, Item item, UseTarget on) => [new(Line.Of("relics/one-more-effect"), Share.All)];

    protected override Refusal? WhyNotThis(Reading reading, Relic relic) => relic.Effects.Count < reading.The<RelicNumbers>().Places ? null : Refusal.Because("relics/no-free-place");

    protected override Relic Changed(Reading reading, Dice dice, Relic relic) => relic with { Effects = [.. relic.Effects, reading.DealEffect(dice, relic.Star, relic.Value, relic.Effects)] };
}
