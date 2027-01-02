using Misfits.Core;
using Misfits.NewGame;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>Everything a person could be whom the player makes, and what it costs (new-company.md, "Creating yourself from scratch"). A press takes what stands behind it.</summary>
/// <param name="Points">Still to spend. Below nothing the company can't begin.</param>
public sealed record MakingView(int Points, Seq<AttributeForSale> Attributes, Seq<SkillForSale> Skills, Seq<TraitForSale> Traits);

/// <param name="Own">What was bought.</param>
/// <param name="Now">With what their people and traits do to it.</param>
public sealed record AttributeForSale(Key<AttributeKind> Attribute, Line Name, Amount Own, Amount Now, int Price, Seq<StepForSale> Steps);

/// <param name="Has">None: they have never learned it.</param>
/// <param name="Steps">The first one is to have none, or the star everybody has.</param>
public sealed record SkillForSale(Key<Skill> Skill, Line Name, Star? Has, int Price, Seq<StepForSale> Steps);

/// <param name="Points">Of an attribute.</param>
/// <param name="Star">Of a skill. Neither: to have none of it.</param>
/// <param name="Price">Of all of it. Less than nothing is given back.</param>
/// <param name="Takes">What a press costs now.</param>
public sealed record StepForSale(Amount? Points, Star? Star, int Price, int Takes, bool IsNow, bool IsTooDear, Command Does);

/// <param name="Takes">What a press costs now, with what goes for it.</param>
/// <param name="WhyNot">Why it can't be had besides.</param>
/// <param name="Does">What it changes of theirs: short enough for its tile.</param>
/// <param name="Besides">Everything else it does.</param>
public sealed record TraitForSale(MarkView Mark, Line? Flavor, int Price, int Takes, Seq<FactView> Does, Seq<FactView> Besides, bool IsPicked, Line? WhyNot, Command Press);

/// <summary>What can be said of somebody and changes no number. One of each is picked.</summary>
/// <param name="Archetypes">Who they are, and so how they speak.</param>
/// <param name="Styles">Only of a person the player makes, and only if they can fight.</param>
public sealed record FlavorView(Seq<FreeChoice> Looks, Seq<FreeChoice> Archetypes, Seq<FreeChoice> Backgrounds, Seq<FreeChoice> Styles, Seq<FreeChoice> Moves, Seq<FreeChoice> Orientations, Seq<FreeChoice> Bodies);

/// <param name="Mark">None: it has no sign.</param>
public sealed record FreeChoice(string Key, Line Name, MarkView? Mark, bool IsPicked, Command Does);

public static class MakingShown
{
    private static readonly Derived<TheGame, MakingView> Shop = new("what a person can be made of", View);
    private static readonly Derived<TheGame, FlavorView> Free = new("what can be said of you", Flavors);

    public static MakingView MakingView(this Reading reading) => reading.Get(Shop);

    public static FlavorView FlavorView(this Reading reading) => reading.Get(Free);

    private static MakingView View(Reading reading, TheGame _)
    {
        SelfMade choices = reading.ChoicesOf();
        SelfPrices prices = reading.The<SelfPrices>();
        int left = reading.PointsLeft();
        PersonView who = reading.PersonView(reading.You());
        return new(left,
            reading.Defs<AttributeKind>().OrderBy(attribute => attribute.Order).Select(Attribute).ToSeq(),
            reading.Defs<Skill>().OrderBy(skill => skill.Group).ThenBy(skill => skill.Key).Select(Skill).ToSeq(),
            InPairs(reading, prices.Traits.Keys).Select(trait => Trait(reading, prices, choices, trait, left)).ToSeq());

        AttributeForSale Attribute(AttributeKind kind)
        {
            Amount own = choices.Attributes[kind.Key];
            int price = prices.Attributes[own];
            return new(kind.Key, reading.NameOf(kind.Key), own, who.Attributes.First(one => one.Attribute == kind.Key).Born, price,
                prices.Attributes.Select(step => Step(step.Key, null, step.Value, price, step.Key == own, choices with { Attributes = choices.Attributes.SetItem(kind.Key, step.Key) })).ToSeq());
        }

        SkillForSale Skill(Skill kind)
        {
            Star? had = choices.Skills.TryGetValue(kind.Key, out Star star) ? star : kind.Group == SkillGroup.Common ? Star.Lowest : null;
            int price = had is { } has ? prices.PriceOf(has) : 0;
            Star? least = kind.Group == SkillGroup.Common ? Star.Lowest : null;
            return new(kind.Key, reading.NameOf(kind.Key), had, price,
            [
                Step(null, least, 0, price, had == least, choices with { Skills = choices.Skills.Remove(kind.Key) }),
                .. prices.Skills.Where(step => step.Key >= kind.LeastStar).Select(step => Step(null, step.Key, step.Value, price, step.Key == had, choices with { Skills = choices.Skills.SetItem(kind.Key, step.Key) })),
            ]);
        }

        StepForSale Step(Amount? points, Star? star, int costs, int now, bool isNow, SelfMade then) => new(points, star, costs, costs - now, isNow, IsTooDear(costs - now, left), new MakeYourself(then));
    }

    /// <summary>Character first, then body, then mood; and what can't go together stands together: brave beside craven.</summary>
    private static IEnumerable<Key<Trait>> InPairs(Reading reading, IEnumerable<Key<Trait>> all) => all
        .OrderBy(trait => reading.Def(trait).Group switch { TraitGroup.Personality => 0, TraitGroup.Mood => 2, _ => 1 })
        .ThenBy(trait => reading.RivalsOf(trait).Append(trait).Min()).ThenBy(trait => trait);

    /// <summary>Whoever is over their points can still give something back.</summary>
    private static bool IsTooDear(int takes, int left) => takes > 0 && takes > left;

    private static TraitForSale Trait(Reading reading, SelfPrices prices, SelfMade choices, Key<Trait> trait, int left)
    {
        MarkView mark = reading.TraitMark(trait) with { Name = reading.NameFor(trait, choices.Gender) };
        Seq<FactView> does = reading.Def(trait).Bonuses.Select(row => TopicsShown.Bonus(reading, row, null)).ToSeq();
        Seq<FactView> besides = TopicsShown.BesidesBonuses(reading, reading.Def(trait), choices.Gender).ToSeq();
        Line? flavor = reading.WordOf(trait, "flavor");
        int price = prices.Traits[trait];
        if (choices.Traits.Contains(trait)) return new(mark, flavor, price, -price, does, besides, IsPicked: true, null, new MakeYourself(choices with { Traits = choices.Traits.Where(one => one != trait).ToSeq() }));
        // Whoever becomes brave isn't craven any more.
        Key<Trait>[] rivals = [.. reading.RivalsOf(trait)];
        SelfMade then = choices with { Traits = [.. choices.Traits.Where(one => !rivals.Contains(one)), trait] };
        int takes = price - choices.Traits.Where(rivals.Contains).Sum(one => prices.Traits[one]);
        MakeYourself press = new(then);
        return new(mark, flavor, price, takes, does, besides, IsPicked: false, reading.Refuse(press)?.Why ?? (IsTooDear(takes, left) ? Line.Of("new-game/not-enough", ("points", Amount.Of(Math.Max(0, left)))) : null), press);
    }

    private static FlavorView Flavors(Reading reading, TheGame _)
    {
        Id<Unit> you = reading.You();
        Unit who = reading.Unit(you);
        Flavor says = reading.SaidOfYou();
        bool isMade = reading.IsSelfMade();
        SelfMade choices = reading.ChoicesOf();
        Attack attack = reading.AttackOf(you);
        return new(
            reading.LooksFor(you).Select(look => new FreeChoice(look.Key.Name, Line.Of("new-game/look"), null, look.Key == who.Look, Say(says with { Look = look.Key }))).ToSeq(),
            reading.Defs<Archetype>().Where(one => one.Fits(who.People, who.Gender)).Select(one => new FreeChoice(one.Key.Name, reading.NameOf(one.Key), null, one.Key == who.Archetypes[0], Say(says with { Archetype = one.Key }))).ToSeq(),
            reading.Defs<Background>().Select(one => Marked(MarkKind.Background, one.Key.Name, reading.NameFor(one.Key, who.Gender), one.Key == who.Background, Say(says with { Background = one.Key }))).ToSeq(),
            isMade ? reading.StylesFor(you).Select(style => Marked(MarkKind.Style, style.Key.Name, reading.NameOf(style.Key), style.Key == attack.Style, new MakeYourself(choices with { Style = style.Key }))).ToSeq() : [],
            isMade ? reading.MovesFor(you).Select(move => new FreeChoice(move.Key.Name, reading.NameOf(move.Key), null, move.Key == attack.Move, new MakeYourself(choices with { Move = move.Key }))).ToSeq() : [],
            reading.Defs<Trait>().Where(trait => trait.Group == TraitGroup.Orientation).Select(trait => Marked(reading.TraitMark(trait.Key).Kind, trait.Key.Name, reading.NameFor(trait.Key, who.Gender), who.Traits.Contains(trait.Key), Say(says with { Orientation = trait.Key }))).ToSeq(),
            reading.Defs<Body>().Where(body => body.Fits(who.Gender)).Select(body => new FreeChoice(body.Key.Name, reading.NameFor(body.Key, who.Gender), null, body.Key == who.Body, Say(says with { Body = body.Key }))).ToSeq());

        static FreeChoice Marked(MarkKind kind, string key, Line name, bool isPicked, Command does) => new(key, name, new(kind, key, name), isPicked, does);
        static DescribeYourself Say(Flavor says) => new(says);
    }
}
