using Misfits.Asks;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What somebody new is told of: who they are, their life, how they speak and what they say first.</summary>
/// <param name="Backgrounds">It may pick one of these. None: it is settled.</param>
/// <param name="Archetypes">And one or two of these; the first leads.</param>
/// <param name="From">Where they come from.</param>
public sealed record CardDealt(Described Who, Line From, Seq<Key<Background>> Backgrounds, Seq<Key<Archetype>> Archetypes, Wanted Wanted) : AboutOne(Who)
{
    private const string Background = "background", Archetype = "archetypes";
    private const int MostArchetypes = 2;

    public override AskSwitch Switch => AskSwitch.NamesAndDescriptions;

    /// <summary>A child of ours, who looks like nobody in the company.</summary>
    public bool IsOurChild { get; init; }

    public override IEnumerable<Field> Form() =>
    [
        .. Backgrounds.Count > 0 ? [Field.OneOf(Background, Backgrounds.Select(one => one.Name).ToSeq())] : Array.Empty<Field>(),
        .. Archetypes.Count > 0 ? [Field.SomeOf(Archetype, Archetypes.Select(one => one.Name).ToSeq(), 1, MostArchetypes)] : Array.Empty<Field>(),
        .. Wanted.Form(),
    ];

    // Whoever is met has no such request any more, so nothing that somebody saw changes.
    internal override void Take(Change change, Id<Unit> unit, Request answered)
    {
        Unit who = change.Now.Unit(unit);
        if (answered.AnswerTo(Background) is [var background]) who = who with { Background = new(background) };
        if (answered.AnswerTo(Archetype)?.Select(one => new Key<Archetype>(one)).ToSeq() is { } archetypes)
        {
            bool isAnother = archetypes[0] != who.FirstArchetype;
            who = who with { FirstArchetype = archetypes[0], Archetypes = archetypes };
            if (isAnother && LookAfter(change.Now, who) is { } look) who = Making.Wearing(change.Now, who, look);
        }
        change.Put(UnitState.Units, unit, who);
        Wanted.Take(change, unit, answered);
    }

    /// <summary>Another first archetype brings its look, but for whoever got theirs for a background that was asked for.</summary>
    private Look? LookAfter(Reading reading, Unit who)
    {
        Look was = reading.Def(who.Look);
        LookWanted wanted = new(was.Group, who.FirstArchetype);
        return IsOurChild ? Casting.LookOfItsOwn(reading, wanted, who.NameList) : Backgrounds.Count == 0 ? null : Casting.LookOfHeritage(reading, wanted, was.Heritage);
    }
}

/// <summary>Asks for the words about somebody new, while nobody has seen them.</summary>
public static class Cards
{
    /// <summary>For somebody the player has seen already: words only, and what their attack is called.</summary>
    public static void AskWords(this Change change, Id<Unit> unit)
    {
        change.Ask(unit, new CardDealt(change.Now.Describe(unit), change.Now.Unit(unit).From, [], [], WantedOf(change.Now, unit)));
        change.AskAttackWords(unit);
    }

    /// <param name="wasPromised">Their background was asked for, so it stays, and with it their look.</param>
    internal static void AskCard(this Change change, Id<Unit> unit, Inborn inborn, bool wasPromised, bool isOurChild)
    {
        // Dice of their own: whether anybody asks an AI moves nobody's luck.
        Dice dice = change.Dice("what the AI may pick", unit.Number);
        Reading now = change.Now;
        Unit who = now.Unit(unit);
        AiNumbers numbers = now.The<UnitNumbers>().FromAi;
        Seq<Key<Background>> backgrounds = wasPromised || isOurChild ? [] : Others(who.Background, Characters.Backgrounds(now, inborn.Skills, who.MainSkill).Select(one => one.Key).Where(Teaches), numbers.Backgrounds);
        Seq<Key<Archetype>> archetypes = Others(who.FirstArchetype, Characters.Archetypes(now, inborn, numbers.Archetypes).Select(one => one.Key), numbers.Archetypes);
        change.Ask(unit, new CardDealt(now.Describe(unit), who.From, backgrounds, archetypes, WantedOf(now, unit)) { IsOurChild = isOurChild });

        // Their style is dealt, and their look shows it: only what goes with it can be picked.
        bool Teaches(Key<Background> one) => now.AttackOf(unit).Style is not { } style || Attacks.Taught(now, now.Def(style).Class, who.People, one) is var taught && (taught.Count == 0 || taught.Contains(style));

        Seq<Key<T>> Others<T>(Key<T> dealt, IEnumerable<Key<T>> all, int most) where T : class, IRow<T> =>
            [dealt, .. dice.Shuffle(all.Where(one => one != dealt).ToSeq()).Take(most - 1)];
    }

    private static Wanted WantedOf(Reading reading, Id<Unit> unit)
    {
        // A captive says nothing before they are one of us, and then it depends on what they became.
        bool speaks = reading.Unit(unit).MadeAs == Standing.Merc;
        return Wanted.Of(reading, unit, text => text.Part == TextPart.Life || speaks && text.Part == TextPart.Speech, speaks ? Standing.Merc : null);
    }
}
