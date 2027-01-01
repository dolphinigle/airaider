using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Events;
using Misfits.Finds;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>Who came, how they came to stay, and who left: remembered by them, by who brought or taught them, and by who was close.</summary>
internal static class ComingAndGoing
{
    public static void Add(Registry to)
    {
        to.Hear<UnitJoined>((change, joined) =>
        {
            switch (joined.From)
            {
                case Arrival.Start: Found(change, joined.Unit); break;
                case Arrival.BornHere: ComeHome(change, joined.Unit); break;
                // The paper of the coming week tells it.
                case Arrival.Retirement: change.Remember(change.Now.KindOf(Happening.CameBack)!, [new(joined.Unit, RoleIn.Subject)], week: change.Now.Week() + 1); break;
            }
        });
        to.Hear<UnitHired>((change, hired) => Meet(change, Happening.Joined, hired.Unit, hired.From));
        to.Hear<UnitCaptured>((change, captured) => Meet(change, Happening.Captured, captured.Unit, captured.From));
        to.Hear<UnitLeft>((change, left) =>
        {
            if (WhatItWas(left) is { } parting) change.Remember(change.Now.KindOf(parting)!, [new(left.Unit, RoleIn.Subject)], week: PaperOf(change.Now, parting));
        });
        to.Hear<CloseTo>(AddClose);
        to.Hear<Converted>((change, converted) => change.Remember(converted.As == Standing.Thrall ? Happening.MadeThrall : Happening.WonOver,
            [new(converted.Unit, RoleIn.Subject), new(converted.Teacher, RoleIn.Helper)]));
        to.Hear<SentToPens>((change, sent) => change.Remember(Happening.SentToPens, [new(sent.Unit, RoleIn.Subject)]));
        to.Hear<UnitCaughtAgain>((change, caught) => change.Remember(Happening.CaughtAgain,
            [new(caught.Unit, RoleIn.Subject), .. change.Now.WalkNow()!.Squad.Select(walker => new Witness(walker.Unit, RoleIn.Squad))],
            memory => memory with { Story = change.Now.StoryOfCard(change.Now.WalkNow()!.Quest.Id)?.Id }));
    }

    /// <summary>All who begin a company do it together.</summary>
    private static void Found(Change change, Id<Unit> unit)
    {
        Witness founder = new(unit, RoleIn.Subject);
        if (InThisWeek(change.Now, change.Now.Week(), Happening.Founded) is { } founded) change.Join(change.Now.Week(), founded, founder);
        else change.Remember(Happening.Founded, [founder]);
    }

    private static void ComeHome(Change change, Id<Unit> child)
    {
        Seq<Id<Person>> parents = change.Now.Person(change.Now.PersonOf(child)!.Value).Parents;
        change.Remember(Happening.ChildHome,
            [new(child, RoleIn.Subject), .. from parent in parents
                                            where change.Now.Person(parent).Unit is not null
                                            let one = change.Now.Person(parent).Unit!.Value
                                            select new Witness(one, RoleIn.Close) { Tie = change.Now.TieOf(child, one) }],
            memory => memory with { Story = change.Now.StoryThisWeek<ReturnDue>() });
    }

    /// <summary>A building's people looked for them, or a squad came upon them.</summary>
    private static void Meet(Change change, Happening what, Id<Unit> unit, Source from)
    {
        bool isLookedFor = from.Building is not null;
        change.Remember(what, [new(unit, RoleIn.Subject), .. from.BroughtBy.Select(one => new Witness(one, isLookedFor ? RoleIn.Helper : RoleIn.Squad))],
            memory => memory with { Where = isLookedFor || !from.WeWereThere ? null : from.Says });
    }

    /// <summary>None: nobody is to hear of it, or they were gone long before.</summary>
    private static Happening? WhatItWas(UnitLeft left) => left.Was == Standing.Retired ? null : left.By switch
    {
        Departure.Retired => Happening.Retired,
        Departure.Sold or Departure.HandedOver => Happening.Sold,
        Departure.Escaped => Happening.Escaped,
        Departure.Dismissed or Departure.LetGo or Departure.Hungry or Departure.Thirsty => Happening.Left,
        _ => null,
    };

    private static int PaperOf(Reading reading, Happening parting) => parting is Happening.Retired or Happening.CameBack ? reading.Week() + 1 : reading.Week();

    /// <summary>It is told of whoever has just left or come back.</summary>
    private static void AddClose(Change change, CloseTo close)
    {
        foreach (Happening what in new[] { Happening.Left, Happening.Sold, Happening.Escaped, Happening.Retired, Happening.CameBack })
        {
            int week = PaperOf(change.Now, what);
            if (InThisWeek(change.Now, week, what, close.Unit) is { } parting) change.Join(week, parting, new(close.To, RoleIn.Close) { Tie = close.As });
        }
    }

    private static Memory? InThisWeek(Reading reading, int week, Happening what, Id<Unit>? of = null) =>
        reading.HappenedIn(week).LastOrDefault(memory => reading.Def(memory.Kind).What == what && (of is null || memory.People[0].Unit == of));
}
