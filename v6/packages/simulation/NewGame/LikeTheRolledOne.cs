using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.NewGame;

/// <summary>The person the player makes becomes the one the dice have just brought, as far as the points go (D-1103 point 4552). From there they change what they like.</summary>
public sealed record BeginFromTheDice : Command;

/// <summary>Somebody who was dealt, as choices that have a price.</summary>
internal static class LikeTheRolledOne
{
    internal static void Add(Registry to) => Founding.WhileChoosing<BeginFromTheDice>(to, (_, _) => null, (change, _) =>
    {
        Draft draft = change.Now.MustDraft();
        Unit rolled = change.Now.Unit(draft.FromDice);
        change.Draw(now => now with
        {
            Choices = Payable(change.Now, Choices(change.Now, rolled), change.Now.Budget()),
            IsTheirOwn = false,
            Says = now.Says with { Name = rolled.Name, Archetype = rolled.Archetypes[0], Background = rolled.Background, Orientation = OrientationOf(change.Now, rolled), Look = rolled.Look, Body = rolled.Body, Story = rolled.Story },
            // Nobody wrote it.
            DealtName = now.WrittenName is null ? rolled.Name : now.DealtName,
        });
        change.PutYourself(isMade: true);
    });

    private static SelfMade Choices(Reading reading, Unit rolled)
    {
        SelfPrices prices = reading.The<SelfPrices>();
        Attack attack = reading.AttackOf(rolled.Id);
        return new(rolled.Gender, rolled.People,
            reading.SkillsOf(rolled.Id).Where(skill => prices.Skills.ContainsKey(skill.Value.Star) && skill.Value.Star >= reading.Def(skill.Key).LeastStar).ToImmutableSortedDictionary(skill => skill.Key, skill => skill.Value.Star),
            rolled.Attributes.ToImmutableSortedDictionary(attribute => attribute.Key, attribute => prices.Attributes.Keys.MinBy(step => Math.Abs((step - attribute.Value).Hundredths))),
            rolled.Traits.Where(prices.Traits.ContainsKey).ToSeq(), attack.Style, attack.Move);
    }

    private static Key<Trait>? OrientationOf(Reading reading, Unit who) => who.Traits.Where(trait => reading.Def(trait).Group == TraitGroup.Orientation).Select(trait => (Key<Trait>?)trait).FirstOrDefault();

    /// <summary>While it is too dear, the one step down that saves most is taken.</summary>
    private static SelfMade Payable(Reading reading, SelfMade choices, int budget)
    {
        SelfPrices prices = reading.The<SelfPrices>();
        while (prices.Of(choices) > budget) choices = Less(prices, choices).MinBy(prices.Of)!;
        return choices;
    }

    private static IEnumerable<SelfMade> Less(SelfPrices prices, SelfMade choices)
    {
        foreach ((Key<AttributeKind> attribute, Amount value) in choices.Attributes)
            if (prices.Attributes.Keys.Where(step => step < value).Cast<Amount?>().Max() is { } lower) yield return choices with { Attributes = choices.Attributes.SetItem(attribute, lower) };
        foreach ((Key<Skill> skill, Star star) in choices.Skills)
            yield return choices with { Skills = prices.Skills.Keys.Where(step => step < star).Cast<Star?>().Max() is { } lower ? choices.Skills.SetItem(skill, lower) : choices.Skills.Remove(skill) };
        foreach (Key<Trait> trait in choices.Traits.AsEnumerable()) yield return choices with { Traits = choices.Traits.Where(one => one != trait).ToSeq() };
    }
}
