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
        Inborn inborn = Birth.Throw(change.Now, dice, promised);
        return Finish(change, dice, id, order.As, order.From, inborn, promised.Background, ticket: null);
    }

    /// <summary>A child comes home: what stands on the ticket is as it was, the rest is dealt now.</summary>
    public static Id<Unit> Make(this Change change, Ticket ticket, Line from)
    {
        (Id<Unit> id, Dice dice) = Begin(change);
        return Finish(change, dice, id, Standing.Merc, from, ticket.Inborn, background: null, ticket);
    }

    private static (Id<Unit>, Dice) Begin(Change change)
    {
        Id<Unit> id = change.NewId<Unit>();
        return (id, change.Dice("somebody new", id.Number));
    }

    private static Id<Unit> Finish(Change change, Dice dice, Id<Unit> id, Standing madeAs, Line from, Inborn inborn, Key<Background>? background, Ticket? ticket)
    {
        Reading now = change.Now;
        Key<Skill> main = MainSkills.Of(now, dice, inborn);
        Key<Background> was = background ?? Characters.Background(now, dice, inborn.Skills, main, alwaysSuits: ticket is not null);
        Attack attack = Attacks.Deal(now, dice, inborn, main, was);
        Key<Archetype> archetype = Characters.Archetype(now, dice, inborn);
        LookWanted wanted = new(LookGroup.Of(inborn, madeAs, main, attack.Style), archetype);
        Look look = ticket is null ? Casting.LookFor(now, wanted, background) : Casting.LookOfItsOwn(now, wanted, ticket.NameList);
        (FullName name, Key<NameList> list) = ticket is null ? change.DealName(dice, inborn.People, inborn.Gender, look.Heritage is { } heritage ? now.Def(heritage).Lists : []) : (ticket.Name, ticket.NameList);

        change.Put(UnitState.Skills, id, inborn.Skills.ToImmutableSortedDictionary(skill => skill.Key, skill => OwnSkill.New(skill.Value)));
        change.Put(UnitState.Attacks, id, attack);
        change.Put(UnitState.Units, id, new()
        {
            Id = id,
            Standing = Standing.Unmet,
            MadeAs = madeAs,
            Name = name,
            NameList = list,
            From = from,
            People = inborn.People,
            Gender = inborn.Gender,
            Attributes = inborn.Attributes,
            Traits = [.. inborn.Traits, .. Heightened(now, look)],
            MainSkill = main,
            OtherStyle = attack.Style is null ? null : Attacks.OtherStyle(now, dice, inborn, main, was),
            Background = was,
            Story = dice.Below(now.The<UnitNumbers>().Stories),
            Archetypes = [archetype],
            Look = look.Key,
            Body = look.Body,
            Height = look.Height,
        });
        return id;
    }

    private static IEnumerable<Key<Trait>> Heightened(Reading reading, Look look)
    {
        Heights heights = reading.Defs<Heights>().Single(one => one.People == look.People && one.Gender == look.Gender);
        if (look.Height <= heights.ShortUpTo) return [reading.The<UnitNumbers>().Short];
        return look.Height >= heights.TallFrom ? [reading.The<UnitNumbers>().Tall] : [];
    }
}
