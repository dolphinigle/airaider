using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.NewGame;

/// <summary>It holds from the next roll on.</summary>
public sealed record WishFor(Wish Wish) : Command;

/// <summary>Another person. Whoever was there is gone.</summary>
public sealed record RollYourself : Command;

/// <summary>Whether the player takes the person they rolled or the one they make. The other waits as they are.</summary>
public sealed record TakeYourself(bool IsMade) : Command;

/// <summary>Everything that counts of the person the player makes, as it is now.</summary>
public sealed record MakeYourself(SelfMade Choices) : Command;

/// <summary>All that the player says of their own person, as it is now: of whoever they take.</summary>
public sealed record DescribeYourself(Flavor Says) : Command;

/// <summary>An idea for the name of whoever they take, and another one than now.</summary>
public sealed record DealYourName : Command;

/// <summary>Who the player will be: a person the dice bring, or one they make and pay for with points.</summary>
public static class Choosing
{
    /// <summary>It costs nothing and gives nothing back.</summary>
    internal static readonly Amount UsualAttribute = Amount.Of(10);

    private static readonly Key<Strength> Surely = new("guaranteed");

    /// <summary>The person the company would begin with now.</summary>
    public static Id<Unit> You(this Reading reading) => reading.MustDraft() is { IsMade: true } draft ? draft.FromChoices : reading.MustDraft().FromDice;

    public static bool IsSelfMade(this Reading reading) => reading.MustDraft().IsMade;

    public static Wish WishOf(this Reading reading) => reading.MustDraft().Wish;

    /// <summary>They have changed something that counts of the person they make: it is no longer as it began.</summary>
    public static bool HasOwnChoices(this Reading reading) => reading.MustDraft().IsTheirOwn;

    public static SelfMade ChoicesOf(this Reading reading) => reading.MustDraft().Choices;

    /// <summary>As far as it suits whoever they take.</summary>
    public static Flavor SaidOfYou(this Reading reading) => reading.Suiting(reading.You(), reading.MustDraft().Says);

    /// <summary>All the points the player has, from what they have done in any game.</summary>
    public static int Budget(this Reading reading) => reading.Budget(reading.MustDraft().Before);

    public static int Budget(this Reading reading, PlayedBefore before)
    {
        SelfPrices prices = reading.The<SelfPrices>();
        return prices.Budget + prices.ForAGoal * before.Goals.Count(goal => reading.Def(goal.Goal).Steps.All(step => goal.Done.Contains(step.Name))) + prices.ForAnEpithet * before.Epithets;
    }

    /// <summary>Below nothing the company can't begin.</summary>
    public static int PointsLeft(this Reading reading) => reading.Budget() - reading.The<SelfPrices>().Of(reading.ChoicesOf());

    internal static int Of(this SelfPrices prices, SelfMade choices) =>
        choices.Skills.Sum(skill => prices.PriceOf(skill.Value)) + choices.Attributes.Sum(attribute => prices.Attributes[attribute.Value]) + choices.Traits.Sum(trait => prices.Traits[trait]);

    /// <summary>The fewest stars anybody has in it cost nothing.</summary>
    public static int PriceOf(this SelfPrices prices, Star star) => prices.Skills.GetValueOrDefault(star);

    /// <summary>How many of these somebody can have, as in anybody who is dealt: three of body, three of character, one mood.</summary>
    public static TraitOdds PlaceOf(this Reading reading, Key<Trait> trait) => reading.The<UnitNumbers>().Traits.Single(odds => odds.Groups.Contains(reading.Def(trait).Group));

    internal static void Add(Registry to)
    {
        Founding.WhileChoosing<WishFor>(to, (_, _) => null, (change, set) => change.Draw(draft => draft with { Wish = set.Wish }));
        Founding.WhileChoosing<RollYourself>(to, (_, _) => null, (change, _) =>
        {
            // What was said of somebody else goes with them; what the player wrote stays.
            change.Draw(draft => draft with { Rolled = new(draft.Rolled.Number + 1, draft.Wish), Says = Flavor.None with { Name = draft.WrittenName, Texts = draft.Says.Texts } });
            change.PutYourself(isMade: false);
        });
        Founding.WhileChoosing<TakeYourself>(to, WhyNotTaken, (change, take) => change.Draw(draft => draft with { IsMade = take.IsMade }));
        LikeTheRolledOne.Add(to);
        Founding.WhileChoosing<MakeYourself>(to, (reading, make) => WhyNotMade(reading, make.Choices), (change, make) =>
        {
            change.Draw(draft => draft with
            {
                Choices = make.Choices,
                IsTheirOwn = true,
                // A name that was dealt was one for a woman, or for an elf.
                Says = (draft.Choices.Gender, draft.Choices.People) == (make.Choices.Gender, make.Choices.People) ? draft.Says : draft.Says with { Name = draft.WrittenName },
            });
            change.PutYourself(isMade: true);
        });
        Founding.WhileChoosing<DescribeYourself>(to, (reading, describe) => reading.WhyNotSaid(reading.You(), describe.Says), (change, describe) => Describe(change, describe.Says));
        Founding.WhileChoosing<DealYourName>(to, (_, _) => null, (change, _) =>
        {
            FullName name = change.NameIdea(change.NextDice("another name for you"), change.Now.You());
            change.Draw(draft => draft with { DealtName = name });
            Describe(change, change.Now.SaidOfYou() with { Name = name });
        }, throwsDice: true);
    }

    /// <summary>A person of one's own is for whoever has done a goal in any company (D-1103 point 4542): the first one is rolled.</summary>
    private static Refusal? WhyNotTaken(Reading reading, TakeYourself take) =>
        !take.IsMade || reading.MustDraft().Before.HasDoneAGoal ? null : Refusal.Because("new-game/needs-a-goal");

    private static void Describe(Change change, Flavor says)
    {
        change.Draw(draft => draft with { Says = says });
        change.PutYourself(isMade: false);
        change.PutYourself(isMade: true);
    }

    /// <summary>As the choices have them now.</summary>
    internal static void PutYourself(this Change change, bool isMade)
    {
        Draft draft = change.Now.MustDraft();
        Line from = Line.Of("new-game/founded");
        if (isMade) change.MakeYourself(draft.FromChoices, draft.Choices, from, draft.Says);
        else change.RollYourself(draft.FromDice, draft.Rolled.Number, Promised(change.Now, draft), from, draft.Says);
    }

    /// <summary>What was wished, and one skill they are good at, whichever it is.</summary>
    private static Seq<Lean> Promised(Reading reading, Draft draft)
    {
        Skill good = reading.Settled("what you are good at", draft.Rolled.Number).Pick(reading.Defs<Skill>());
        return
        [
            new SkillLean(Surely, good.Key, reading.The<SelfPrices>().Promised),
            .. draft.Rolled.Wished.Gender is { } gender ? [new GenderLean(Surely, gender)] : Array.Empty<Lean>(),
            .. draft.Rolled.Wished.People is { } people ? [new PeopleLean(Surely, people)] : Array.Empty<Lean>(),
        ];
    }

    private static Refusal? WhyNotMade(Reading reading, SelfMade choices)
    {
        SelfPrices prices = reading.The<SelfPrices>();
        foreach ((Key<Skill> skill, Star star) in choices.Skills)
            if (star < reading.Def(skill).LeastStar || !prices.Skills.ContainsKey(star)) return Refusal.Because("new-game/too-few-stars", ("skill", reading.NameOf(skill)));
        if (choices.Attributes.Count != reading.Defs<AttributeKind>().Count || choices.Attributes.Values.Any(value => !prices.Attributes.ContainsKey(value))) throw new ArgumentException("Each attribute is one of those with a price.");
        return WrongTraits(reading, prices, choices.Traits);
    }

    private static Refusal? WrongTraits(Reading reading, SelfPrices prices, Seq<Key<Trait>> traits)
    {
        if (traits.Any(trait => !prices.Traits.ContainsKey(trait)) || traits.Distinct().Count() < traits.Count) throw new ArgumentException("Each trait is one of those with a price, and there once.");
        foreach (IGrouping<TraitOdds, Key<Trait>> place in traits.GroupBy(reading.PlaceOf))
            if (place.Count() > place.Key.Most) return Refusal.Because("new-game/too-many-traits", ("most", Amount.Of(place.Key.Most)));
        return traits.Any(trait => reading.RivalsOf(trait).Any(traits.Contains)) ? Refusal.Because("new-game/opposites") : null;
    }
}
