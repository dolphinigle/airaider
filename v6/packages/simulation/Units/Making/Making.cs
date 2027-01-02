using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>Makes somebody new, who is still to be met. The dice are their own, so they are the same person whenever they are made.</summary>
public static class Making
{
    public static Id<Unit> Make(this Change change, Order order)
    {
        (Id<Unit> id, Dice dice) = Begin(change);
        Promises promised = Promises.That(change.Now, dice, order.Leans);
        Inborn inborn = Birth.Throw(change.Now, dice, promised, order.Taste);
        return Finish(change, dice, id, order, inborn, promised.Background, ticket: null);
    }

    /// <summary>A child comes home: what stands on the ticket is as it was, the rest is dealt now.</summary>
    public static Id<Unit> Make(this Change change, Ticket ticket, Line from)
    {
        (Id<Unit> id, Dice dice) = Begin(change);
        return Finish(change, dice, id, new(Standing.Merc, from) { WeKnowTheRest = true }, ticket.Inborn, background: null, ticket);
    }

    private static (Id<Unit>, Dice) Begin(Change change)
    {
        Id<Unit> id = change.NewId<Unit>();
        return (id, change.Dice("somebody new", id.Number));
    }

    internal static Id<Unit> Finish(Change change, Dice dice, Id<Unit> id, Order order, Inborn inborn, Key<Background>? background, Ticket? ticket)
    {
        Reading now = change.Now;
        Key<Skill> main = MainSkills.Of(now, dice, inborn);
        Key<Background> was = background ?? Characters.Background(now, dice, inborn.Skills, main, alwaysSuits: ticket is not null, order.Taste);
        Attack attack = Attacks.Deal(now, dice, inborn, main, was);
        Key<Archetype> archetype = Characters.Archetype(now, dice, inborn);
        LookWanted wanted = new(LookGroup.Of(inborn, order.As, main, attack.Style), archetype);
        Look look = ticket is null ? Casting.LookFor(now, wanted, background) : Casting.LookOfItsOwn(now, wanted, ticket.NameList);
        (FullName name, Key<NameList> list) = ticket is null ? change.DealName(dice, inborn.People, inborn.Gender, look.Heritage is { } heritage ? now.Def(heritage).Lists : []) : (ticket.Name, ticket.NameList);

        Put(change, id, order, inborn, new()
        {
            Main = main,
            Background = was,
            Attack = attack,
            OtherStyle = attack.Style is null ? null : Attacks.OtherStyle(now, dice, inborn, main, was),
            Archetype = archetype,
            Look = look,
            Name = name,
            NameList = list,
            Story = dice.Below(now.The<UnitNumbers>().Stories),
        });
        if (!order.AsksNothing)
        {
            change.AskCard(id, inborn, wasPromised: background is not null, isOurChild: ticket is not null);
            change.OfferAttacks(id);
        }
        return id;
    }

    internal static void Put(Change change, Id<Unit> id, Order order, Inborn inborn, Grown grown)
    {
        change.Put(UnitState.Skills, id, inborn.Skills.ToImmutableSortedDictionary(skill => skill.Key, skill => OwnSkill.New(skill.Value)));
        change.Put(UnitState.Attacks, id, grown.Attack);
        change.Put(UnitState.Units, id, Wearing(change.Now, new()
        {
            Id = id,
            Standing = Standing.Unmet,
            MadeAs = order.As,
            IsAvatar = order.IsYou,
            Name = grown.Name,
            NameList = grown.NameList,
            From = order.From,
            People = inborn.People,
            Gender = inborn.Gender,
            Attributes = inborn.Attributes,
            Traits = inborn.Traits,
            MainSkill = grown.Main,
            OtherStyle = grown.OtherStyle,
            Background = grown.Background,
            Story = grown.Story,
            HasStoryEnd = !order.WeKnowTheRest,
            FirstArchetype = grown.Archetype,
            Archetypes = [grown.Archetype],
            Look = grown.Look.Key,
            Body = grown.Look.Body,
            Height = grown.Look.Height,
        }, grown.Look));
    }

    /// <summary>Body and height come with the look, since it shows them.</summary>
    internal static Unit Wearing(Reading reading, Unit who, Look look) => OfHeight(reading, who with { Look = look.Key, Body = look.Body }, look.Height);

    /// <summary>With Tall, Short or neither, as it is now.</summary>
    internal static Unit OfHeight(Reading reading, Unit who, int height)
    {
        IEnumerable<Key<Trait>> others = who.Traits.Where(trait => reading.Def(trait).Group != TraitGroup.Height);
        return who with { Height = height, Traits = [.. others, .. HeightTrait(reading, who.People, who.Gender, height) is { } trait ? [trait] : Array.Empty<Key<Trait>>()] };
    }

    /// <summary>Short, Tall or nothing worth a word, among their own people and gender.</summary>
    internal static Key<Trait>? HeightTrait(Reading reading, Key<People> people, Gender gender, int height)
    {
        Heights heights = reading.HeightsOf(people, gender);
        return height <= heights.ShortUpTo ? reading.The<UnitNumbers>().Short : height >= heights.TallFrom ? reading.The<UnitNumbers>().Tall : null;
    }
}
