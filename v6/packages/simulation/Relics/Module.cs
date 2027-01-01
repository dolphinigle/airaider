using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relics;

/// <summary>Worn or in the stock.</summary>
public sealed record OwnsRelic : Condition
{
    public Star Star { get; init; } = Star.Of(1);
    /// <summary>So many stars its Value shows.</summary>
    public int Value { get; init; } = 1;
}

/// <summary>Things somebody carries that make them better at something.</summary>
public sealed class RelicsModule : Module
{
    /// <summary>What every relic does counts so much.</summary>
    public static readonly Stat<TheGame, Share> RelicStrength = Stat.OfGame<Share>("RelicStrength");

    /// <summary>Before the week's work.</summary>
    public static readonly Step Combine = new("relics combine", Combining.Combine, ThrowsDice: true);

    public override void Add(Registry to)
    {
        to.Says<OpensRelics>();
        to.Says<CombinesRelics>();
        to.Says<AtRelic>();
        to.Says<RerollsRelic>();
        to.Says<ExaltsRelic>();
        to.Content<RelicEffect>("relics/effects");
        to.Content<RelicTag>("relics/tags");
        to.Content<RelicThing>("relics/relics");
        to.Numbers<RelicNumbers>("relics/numbers");
        ContentRules.Add(to);
        to.Part(RelicState.Relics.Table);
        to.Part(RelicState.Combinator.Part);
        to.Stat(RelicStrength);
        to.GivesTo<OneUnit>(Giving.Gives);
        to.Condition<RelicSuits>(Giving.Suits);
        to.Condition<HoldsThing>((reading, asked, cast) => reading.RelicOf(cast.Who(asked.Who)) is { } relic && reading.Def(relic.Thing).Tag == asked.Tag);
        to.Condition<OwnsRelic>((reading, asked, _) => reading.Of(RelicState.Relics.Table).Values.Any(relic => relic.IsOpened && relic.Star >= asked.Star && reading.ValueStarOf(relic.Value) >= asked.Value));
        to.Fact<RelicGained>();
        to.Fact<RelicGiven>();
        to.Fact<RelicTakenOff>();
        to.Fact<RelicSold>();
        to.Fact<RelicChanged>();
        to.Fact<RelicsCombined>();
        Wearing.Add(to);
        Combining.Add(to);
    }
}
