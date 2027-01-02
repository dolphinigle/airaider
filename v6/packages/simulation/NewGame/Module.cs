using Misfits.Core;
using Misfits.Units;

namespace Misfits.NewGame;

/// <summary>How a company begins, and what it is called, flies and can bear as long as it lasts.</summary>
public sealed class NewGameModule : Module
{
    public override void Add(Registry to)
    {
        to.Content<Scenario>("new-game/scenarios");
        to.Content<GameDifficulty>("new-game/difficulties");
        to.Numbers<SelfPrices>("new-game/prices");
        to.Content<FlagFamily>("new-game/flag-families");
        to.Content<FlagPattern>("new-game/flag-patterns");
        to.Content<FlagEmblem>("new-game/flag-emblems");
        to.Content<FlagColour>("new-game/flag-colours");
        to.Numbers<FlagNumbers>("new-game/flags");
        to.Part(NewGameState.Company.Part);
        to.Part(NewGameState.Draft.Part);
        to.Fact<CompanyBegan>();
        to.Fact<CompanyRenamed>();
        to.Fact<FlagChanged>();
        to.Fact<DifficultyLowered>();
        to.Check<SelfPrices>(WithoutPrice);
        Founding.Add(to);
        Choosing.Add(to);
        Naming.Add(to);
        Courting.Add(to);
        to.Says<ChangesNameAndFlag>();
    }

    private static IEnumerable<string> WithoutPrice(Reading reading, SelfPrices prices)
    {
        foreach (Star star in Star.All.Where(star => star > Star.Lowest && !prices.Skills.ContainsKey(star))) yield return $"{star} has no price.";
        foreach (Amount value in reading.The<UnitNumbers>().Attributes.Keys.Where(value => !prices.Attributes.ContainsKey(value))) yield return $"An attribute of {value} has no price.";
        if (prices.Attributes.GetValueOrDefault(Choosing.UsualAttribute, 1) != 0) yield return "An attribute nobody touched costs something.";
        foreach (Trait trait in reading.Defs<Trait>().Where(trait => trait.Group is TraitGroup.Body or TraitGroup.Looks or TraitGroup.Personality or TraitGroup.Mood && !prices.Traits.ContainsKey(trait.Key)))
            yield return $"{trait.Key} has no price.";
    }
}
