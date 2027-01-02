using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What the player says of their own person before the game begins. It costs nothing and moves no number. What isn't said is as it was dealt.</summary>
public sealed record Flavor
{
    public static readonly Flavor None = new();

    public FullName? Name { get; init; }
    public Key<Archetype>? Archetype { get; init; }
    public Key<Background>? Background { get; init; }
    public Key<Trait>? Orientation { get; init; }
    public Key<Look>? Look { get; init; }
    public Key<Body>? Body { get; init; }
    /// <summary>Which of the lives of people like them is theirs.</summary>
    public int? Story { get; init; }
    public ImmutableSortedDictionary<Key<OwnText>, string> Texts { get; init; } = ImmutableSortedDictionary<Key<OwnText>, string>.Empty;
}

/// <summary>What the player chose of a person they make themselves, as far as it counts.</summary>
/// <param name="Skills">With more stars than everybody has.</param>
/// <param name="Style">None, or one they can't fight in: it is dealt.</param>
/// <param name="Move">The same.</param>
public sealed record SelfMade(
    Gender Gender,
    Key<People> People,
    ImmutableSortedDictionary<Key<Skill>, Star> Skills,
    ImmutableSortedDictionary<Key<AttributeKind>, Amount> Attributes,
    Seq<Key<Trait>> Traits,
    Key<Style>? Style,
    Key<Move>? Move);

/// <summary>
/// The player's own person, before the game begins. Everything about them follows from the number of the roll, or from what was chosen, and from what the
/// player says of them. So they are made anew whenever one of these changes, and the rest of them stays as it was. They keep their id.
/// Nobody else is there yet: their name counts as used only once the company begins (UseName).
/// </summary>
public static class Yourself
{
    /// <summary>As anybody new, with these promises.</summary>
    /// <param name="roll">The same number: the same person.</param>
    public static void RollYourself(this Change change, Id<Unit> id, int roll, Seq<Lean> leans, Line from, Flavor says)
    {
        change.Unmake(id);
        Dice dice = change.Now.Settled("your own person, rolled", id.Number, roll);
        Promises promised = Promises.That(change.Now, dice, leans);
        Making.Finish(change, dice, id, Order(from), Birth.Throw(change.Now, dice, promised, Taste.None), promised.Background, ticket: null);
        Say(change, id, says);
    }

    /// <summary>Each thing that is left open has dice of its own, and hangs on as little as can be: another trait brings no other face.</summary>
    public static void MakeYourself(this Change change, Id<Unit> id, SelfMade choices, Line from, Flavor says)
    {
        change.Unmake(id);
        Reading now = change.Now;
        Seq<Skill> common = now.Defs<Skill>().Where(skill => skill.Group == SkillGroup.Common).ToSeq();
        Inborn inborn = new(choices.Gender, choices.People, choices.Attributes, common.Select(skill => skill.Key).Except(choices.Skills.Keys).Aggregate(choices.Skills, (all, skill) => all.Add(skill, Star.Lowest)),
            [.. choices.Traits, TraitDeal.Orientation(now, DiceFor("orientation"))]);
        Key<Skill> main = MainSkills.Of(now, DiceFor("main skill"), inborn);
        Key<Background> background = Characters.Background(now, DiceFor("background"), inborn.Skills.Where(skill => skill.Key == main).ToImmutableSortedDictionary(), main, alwaysSuits: true, Taste.None);
        Attack attack = Attacks.Deal(now, DiceFor("attack"), inborn, main, background, choices.Style, choices.Move);
        Key<Archetype> archetype = DiceFor("archetype").Pick([.. now.Defs<Archetype>().Where(one => one.Fits(choices.People, choices.Gender))]).Key;
        // The name comes first, and a face that goes with it: so another way of fighting brings no other name.
        Dice naming = now.Settled("your own person's name", id.Number, (int)choices.Gender, now.Defs<People>().Select(people => people.Key).ToList().IndexOf(choices.People));
        (FullName name, Key<NameList> list) = change.DealName(naming, choices.People, choices.Gender, []);
        Look look = Casting.LookOfHeritage(now, new(LookGroup.Of(inborn, Standing.Merc, main, attack.Style), archetype), now.Defs<Heritage>().FirstOrDefault(heritage => heritage.Lists.Contains(list))?.Key);
        Heights heights = now.HeightsOf(choices.People, choices.Gender);
        Making.Put(change, id, Order(from), inborn, new()
        {
            Main = main,
            Background = background,
            Attack = attack,
            OtherStyle = attack.Style is null ? null : Attacks.OtherStyle(now, DiceFor("other style"), inborn, main, background),
            Archetype = archetype,
            // Neither Tall nor Short, which would count and have no price.
            Look = look with { Height = Math.Clamp(look.Height, heights.ShortUpTo + 1, heights.TallFrom - 1) },
            Name = name,
            NameList = list,
            Story = DiceFor("story").Below(now.The<UnitNumbers>().Stories),
        });
        Say(change, id, says);

        Dice DiceFor(string what) => now.Settled($"your own person's {what}", id.Number);
    }

    /// <summary>As if they had never been made.</summary>
    public static void Unmake(this Change change, Id<Unit> id)
    {
        if (change.Now.Row(UnitState.Units.Table, id) is not { } who) return;
        if (who.Standing != Standing.Unmet) throw new InvalidOperationException($"{id} is {who.Standing}.");
        change.Drop(UnitState.Units, id);
        change.Drop(UnitState.Skills, id);
        change.Drop(UnitState.Attacks, id);
        change.Drop(UnitState.Words, id);
    }

    /// <summary>What somebody like them could be called too.</summary>
    public static FullName NameIdea(this Change change, Dice dice, Id<Unit> id)
    {
        Unit who = change.Now.Unit(id);
        change.Set(UnitState.Names, new([who.Name.Given], [who.Name.Family]));
        FullName name = change.DealName(dice, who.People, who.Gender, [who.NameList]).Name;
        change.Set(UnitState.Names, new([], []));
        return name;
    }

    /// <summary>Why the player can't say this of them.</summary>
    public static Refusal? WhyNotSaid(this Reading reading, Id<Unit> id, Flavor says)
    {
        if (says.Name is { } name && reading.WhyNotCalled(name) is { } no) return no;
        if (reading.Suiting(id, says) != says) return Refusal.Because("units/not-for-them");
        if (says.Orientation is { } orientation && reading.Def(orientation).Group != TraitGroup.Orientation) throw new ArgumentException($"{orientation} is no orientation.");
        return says.Texts.Select(text => Describing.WhyTooLong(text.Value, reading.Def(text.Key).Longest)).FirstOrDefault(refusal => refusal is not null);
    }

    /// <summary>The drawn people somebody can look like: those who do what they do.</summary>
    public static Seq<Look> LooksFor(this Reading reading, Id<Unit> id) => reading.At(Looks.Of, reading.Def(reading.Unit(id).Look).Group);

    /// <summary>What they could fight in. None: they are no fighter.</summary>
    public static Seq<Style> StylesFor(this Reading reading, Id<Unit> id) =>
        reading.AttackOf(id) is { IsImprovised: false } attack ? Attacks.StylesFor(reading, attack.Class, reading.Unit(id).People).ToSeq() : [];

    public static Seq<Move> MovesFor(this Reading reading, Id<Unit> id) => Attacks.MovesFor(reading, reading.AttackOf(id).Class).ToSeq();

    /// <summary>The other traits about the same thing: nobody has two of them.</summary>
    public static IEnumerable<Key<Trait>> RivalsOf(this Reading reading, Key<Trait> trait) => TraitDeal.RivalsOf(reading, trait);

    /// <summary>Of all that was said, what suits whom they have become.</summary>
    public static Flavor Suiting(this Reading reading, Id<Unit> id, Flavor says)
    {
        Unit who = reading.Unit(id);
        return says with
        {
            Archetype = says.Archetype is { } archetype && reading.Def(archetype).Fits(who.People, who.Gender) ? archetype : null,
            Look = says.Look is { } look && CanLook(reading, who, look) ? look : null,
            Body = says.Body is { } body && reading.Def(body).Fits(who.Gender) ? body : null,
        };
    }

    private static bool CanLook(Reading reading, Unit who, Key<Look> look) => reading.Def(look).Group == reading.Def(who.Look).Group;

    private static Order Order(Line from) => new(Standing.Merc, from) { WeKnowTheRest = true, AsksNothing = true, IsYou = true };

    /// <summary>What doesn't suit whom they have become is passed over, and holds again when it does.</summary>
    private static void Say(Change change, Id<Unit> id, Flavor says)
    {
        Reading now = change.Now;
        Unit who = now.Unit(id);
        says = now.Suiting(id, says);
        if (says.Archetype is { } archetype) who = who with { FirstArchetype = archetype, Archetypes = [archetype] };
        if (says.Background is { } background) who = who with { Background = background };
        if (says.Orientation is { } orientation) who = who with { Traits = [.. who.Traits.Where(trait => now.Def(trait).Group != TraitGroup.Orientation), orientation] };
        // Another look never brings its height, which would count.
        if (says.Look is { } look) who = who with { Look = look, Body = now.Def(look).Body };
        if (says.Body is { } body) who = who with { Body = body };
        if (says.Story is { } story) who = who with { Story = story };
        if (says.Name is { } name) who = who with { Name = name.Trimmed() };
        change.Put(UnitState.Units, id, who);
        change.Set(UnitState.Names, new([], []));
        foreach ((Key<OwnText> text, string written) in says.Texts)
            if (!now.Def(text).OnlyForFighters || !now.AttackOf(id).IsImprovised) change.Write(id, text, written, Writer.Player);
    }
}
