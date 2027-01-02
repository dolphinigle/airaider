using Misfits.Calendar;
using Misfits.Core;
using Misfits.Needs;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>
/// A child of two mercs, from the week it is thrown until it joins. Each stage begins when its event is shown (ChildGoesOn), and tells at the end of the
/// week before that the next is due. So a long queue of events moves a birth, and never puts two steps into one week.
/// </summary>
public static class GrowingUp
{
    private static readonly Line From = Line.Of("relations/born-here");

    /// <summary>Whether anybody in this company has children: the player says so in the options.</summary>
    public static bool ChildrenAreWanted(this Reading reading) => reading.Of(RelationState.ChildrenSetting.Part).AreWanted;

    public static Child Child(this Reading reading, Id<Child> child) => reading.Row(RelationState.Children.Table, child) ?? throw new InvalidOperationException($"There is no {child}.");

    /// <summary>Does what was told to be due still hold, now that its turn has come? When a parent leaves, their child mostly goes with them.</summary>
    public static bool StillDue(this Reading reading, Id<Child> child) => reading.Row(RelationState.Children.Table, child) is { Next: null };

    /// <summary>All that aren't home yet, whoever their parents are.</summary>
    public static Seq<Child> ChildrenToCome(this Reading reading) => reading.Of(RelationState.Children.Table).Values.ToSeq();

    /// <summary>For the card of a parent: whom they expect, and who is growing up. Whoever is about to come home isn't given away.</summary>
    public static Seq<Child> ChildrenNotHome(this Reading reading, Id<Unit> parent) =>
        reading.Of(RelationState.Children.Table).Values.Where(child => child.Parents.Has(parent) && child.Stage != ChildStage.Unannounced && child.Unit is null).ToSeq();

    /// <summary>Its event is shown: the next stage begins, and at the last the child is one of us.</summary>
    public static void ChildGoesOn(this Change change, Id<Child> id)
    {
        if (!change.Now.StillDue(id)) throw new InvalidOperationException($"{id} is not due.");
        Child child = change.Now.Child(id);
        (ChildNumbers numbers, MoodsGiven moods, int week) = (change.Now.The<RelationNumbers>().Children, change.Now.The<RelationNumbers>().Moods, change.Now.Week());
        switch (child.Stage)
        {
            case ChildStage.Unannounced:
                Put(change, child with { Stage = ChildStage.Expected, Next = week + numbers.BornAfter });
                foreach (Id<Unit> parent in ParentsHere(change.Now, child))
                    change.GiveMood(parent, change.Now.MotherOf(child) is not { } mother ? moods.TryingForABaby : parent == mother ? moods.Pregnant : moods.WifeIsPregnant);
                break;
            case ChildStage.Expected:
                Ticket ticket = child.Ticket!;
                Id<Person> person = change.AddPerson(new([change.PlaceOnTree(child.Parents.First), change.PlaceOnTree(child.Parents.Second)]) { Outside = new(ticket.Name, ticket.Inborn.Gender, ticket.Inborn.People) });
                Put(change, child with { Stage = ChildStage.Baby, Next = week + numbers.OneYearAfter, Person = person });
                EndExpecting(change, child);
                Rejoice(change, child, moods.ChildIsBorn, moods.BirthInTheCompany);
                change.Tell(new ChildBorn(id, child.Parents));
                break;
            case ChildStage.Baby:
                Put(change, child with { Stage = ChildStage.Away, Next = week + numbers.AwayAtLeast + change.Now.Settled("weeks away", id.Number).Below(numbers.AwayAtMost - numbers.AwayAtLeast + 1) });
                change.Put(RelationState.Kin, child.Person!.Value, change.Now.Person(child.Person.Value) with { SentAway = week });
                foreach (Id<Unit> parent in ParentsHere(change.Now, child)) change.GiveMood(parent, moods.ChildIsOne);
                break;
            default:
                change.Put(RelationState.Kin, child.Person!.Value, change.Now.Person(child.Person.Value) with { Unit = child.Unit, Outside = null });
                change.Drop(RelationState.Children, id);
                change.Join(child.Unit!.Value, Standing.Merc, Arrival.BornHere);
                Rejoice(change, child, moods.ChildIsHome, moods.ChildCameHome);
                break;
        }
    }

    internal static void Add(Registry to)
    {
        to.Command<SetChildren>((_, _) => null, (change, set) =>
        {
            change.Set(RelationState.ChildrenSetting, new(set.AreWanted));
            // Those of whom nobody knows yet never were. All others go on.
            if (set.AreWanted) return;
            foreach (Child child in change.Now.Of(RelationState.Children.Table).Values)
                if (child.Stage == ChildStage.Unannounced) change.Drop(RelationState.Children, child.Id);
        });
        to.Command<NameChild>(
            (reading, name) => reading.Row(RelationState.Children.Table, name.Child) is not { Ticket: not null, Unit: null } child ? Refusal.Because("relations/no-child-to-name")
                : !child.Parents.Has(reading.Avatar() ?? default) ? Refusal.Because("relations/not-your-child") : reading.WhyNotCalled(name.Name),
            (change, name) =>
            {
                Child child = change.Now.Child(name.Child);
                FullName called = name.Name.Trimmed();
                Put(change, child with { Ticket = child.Ticket! with { Name = called } });
                if (child.Person is { } person) change.Put(RelationState.Kin, person, change.Now.Person(person) with { Outside = change.Now.Person(person).Outside! with { Name = called } });
                change.UseName(called);
            });
    }

    /// <summary>At the end of each week: what falls in the next, then who will have a child.</summary>
    internal static void Run(Change change)
    {
        foreach (Child child in change.Now.Of(RelationState.Children.Table).Values)
            if (child.Next <= change.Now.Week() + 1) TellDue(change, child with { Next = null });
        if (change.Now.ChildrenAreWanted()) ThrowForNew(change);
    }

    /// <summary>A baby goes with the parent who leaves. Who is growing up comes home as long as somebody is there.</summary>
    internal static void ParentLeft(Change change, Id<Unit> parent)
    {
        foreach (Child child in change.Now.Of(RelationState.Children.Table).Values)
        {
            if (!child.Parents.Has(parent) || child.Stage == ChildStage.Away && ParentsHere(change.Now, child).Any()) continue;
            if (child.Stage == ChildStage.Expected) EndExpecting(change, child);
            change.Drop(RelationState.Children, child.Id);
            if (child.Unit is { } made) change.Leave(made, Departure.LetGo);
            if (child.Person is { } person) change.Tell(new ChildLost(child.Id, person));
        }
    }

    /// <summary>Whoever is born is made here, so that their story can be chosen by who they are.</summary>
    private static void TellDue(Change change, Child child)
    {
        Fact due;
        switch (child.Stage)
        {
            case ChildStage.Expected:
                child = child with { Ticket = change.RollChild(change.Dice("birth", child.Id.Number), change.Now.WhatIsPassedOn(child.Parents.First), change.Now.WhatIsPassedOn(child.Parents.Second)) };
                due = new BirthDue(child.Id, child.Parents);
                break;
            case ChildStage.Baby:
                due = new BirthdayDue(child.Id, child.Parents);
                break;
            default:
                child = child with { Unit = change.Make(child.Ticket!, From) };
                due = new ReturnDue(child.Id, child.Parents);
                break;
        }
        Put(change, child);
        change.Tell(due);
    }

    /// <summary>One couple of mercs at a time has a child that isn't home yet, and beside it the player's own.</summary>
    private static void ThrowForNew(Change change)
    {
        Reading now = change.Now;
        Seq<Child> all = now.Of(RelationState.Children.Table).Values.ToSeq();
        bool isOthersTurn = !all.Any(child => !IsYours(now, child.Parents));
        PairOf[] couples = [.. now.Of(RelationState.Pairs.Table).Where(row => MayHaveChild(row.Key, row.Value)).Select(row => row.Key)];
        foreach (PairOf couple in change.Dice("children", now.Week()).Shuffle(couples))
        {
            bool isYours = IsYours(now, couple);
            if (!isYours && !isOthersTurn || !change.Dice("a child", couple.First.Number, couple.Second.Number, now.Week()).Chance(ChanceOf(now, couple))) continue;
            Id<Child> id = change.NewId<Child>();
            Put(change, new(id, couple, ChildStage.Unannounced, Next: null));
            change.Tell(new ExpectingDue(id, couple));
            if (!isYours) isOthersTurn = false;
        }

        bool MayHaveChild(PairOf two, Pair pair) => pair is { StillSince: null, Romance: { Stage: RomanceStage.Married } married } && now.Week() - married.Since >= now.The<RelationNumbers>().Children.MarriedFor
            && (IsYours(now, two) ? now.Courtship().TriesForAChild && !all.Any(child => IsYours(now, child.Parents)) : !all.Any(child => child.Parents.Equals(two)));
    }

    private static Share ChanceOf(Reading reading, PairOf two)
    {
        Amount opinion = reading.OpinionOf(two.First, two.Second);
        return opinion <= Amount.Zero ? Share.None : opinion.AsShare() * reading.The<RelationNumbers>().Children.ForOpinion * reading.HeartOf(two.First).HasChildren * reading.HeartOf(two.Second).HasChildren;
    }

    private static bool IsYours(Reading reading, PairOf parents) => reading.Avatar() is { } you && parents.Has(you);

    private static IEnumerable<Id<Unit>> ParentsHere(Reading reading, Child child) => new[] { child.Parents.First, child.Parents.Second }.Where(reading.IsOfTheCompany);

    private static void EndExpecting(Change change, Child child)
    {
        MoodsGiven moods = change.Now.The<RelationNumbers>().Moods;
        foreach (Id<Unit> parent in ParentsHere(change.Now, child))
            foreach (Key<MoodKind> mood in new[] { moods.Pregnant, moods.WifeIsPregnant, moods.TryingForABaby }) change.EndMood(parent, mood);
    }

    private static void Rejoice(Change change, Child child, Key<MoodKind> parents, Key<MoodKind> others)
    {
        foreach (Id<Unit> parent in ParentsHere(change.Now, child)) change.GiveMood(parent, parents);
        foreach (Id<Unit> merc in change.Now.Mercs())
            if (!child.Parents.Has(merc) && merc != child.Unit) change.GiveMood(merc, others);
    }

    private static void Put(Change change, Child child) => change.Put(RelationState.Children, child.Id, child);
}
