using Misfits.Core;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>A wedding's story, or a child's, is found by the peoples and the genders of those it happens to.</summary>
internal static class FamilyStories
{
    /// <summary>Two people, and the child if there is one.</summary>
    /// <param name="Child">None: nobody knows yet who it will be.</param>
    private sealed record Family(FamilyStep Step, PairOf Two, Inborn? Child);

    private static readonly Derived<FamilyStep, Seq<Event>> OfStep = new("events of a family's step", (reading, step) => reading.Defs<Event>().Where(row => row.Family?.Step == step).ToSeq());

    /// <summary>None: nobody has written one for these. Their day comes all the same.</summary>
    public static Telling? Find(Reading reading, Dice dice, Fact of)
    {
        Family family = FamilyOf(reading, of);
        Telling[] all = [.. from row in reading.Get(OfStep, family.Step)
                            where row.Family!.IsA is not { } gender || family.Child?.Gender == gender
                            from story in row.Stories.Index()
                            where story.Item.Off is null && FitsChild(story.Item, family.Child)
                            let cast = CastFor(reading, family, story.Item)
                            where cast is not null
                            select new Telling(row, story.Index + 1, cast.Value.A, cast.Value.B)];
        return all.Length == 0 ? null : dice.Pick(all);
    }

    public static bool Tells(Fact of) => of is WeddingDue or ExpectingDue or BirthDue or BirthdayDue or ReturnDue;

    private static Family FamilyOf(Reading reading, Fact of)
    {
        return of switch
        {
            WeddingDue wedding => new(FamilyStep.Wedding, PairOf.These(wedding.A, wedding.B), null),
            ExpectingDue expecting => new(FamilyStep.Expecting, expecting.Parents, null),
            BirthDue birth => new(reading.Avatar() is { } you && birth.Parents.Has(you) ? FamilyStep.OwnBirth : FamilyStep.Birth, birth.Parents, Born(birth.Child)),
            BirthdayDue birthday => new(FamilyStep.Birthday, birthday.Parents, Born(birthday.Child)),
            ReturnDue back => new(FamilyStep.Return, back.Parents, Born(back.Child)),
            _ => throw new ArgumentOutOfRangeException(nameof(of)),
        };

        Inborn Born(Id<Child> child) => reading.Child(child).Ticket!.Inborn;
    }

    private static bool FitsChild(Story story, Inborn? child) =>
        (story.Fits!.Child is not { } people || child?.People == people) && (story.C is not { } gender || child?.Gender == gender);

    /// <summary>Either of the two may be A, the one of the lower number first. Of the player's own child B is the other parent, and nobody is A.</summary>
    private static (Id<Unit>? A, Id<Unit>? B)? CastFor(Reading reading, Family family, Story story)
    {
        (Id<Unit> first, Id<Unit> second) = (family.Two.First, family.Two.Second);
        return family.Step == FamilyStep.OwnBirth && reading.Avatar() == second ? Try(second, first) : family.Step == FamilyStep.OwnBirth ? Try(first, second) : Try(first, second) ?? Try(second, first);

        (Id<Unit>?, Id<Unit>?)? Try(Id<Unit> a, Id<Unit> b) => Plays(a, story.A, story.Fits!.A) && Plays(b, story.B, story.Fits.B) ? (story.A is null ? null : a, story.B is null ? null : b) : null;

        // Who isn't named may be anybody, also somebody who has left.
        bool Plays(Id<Unit> unit, Gender? told, Key<People>? people) =>
            told is null || reading.IsOfTheCompany(unit) && reading.Unit(unit).Gender == told && (people is null || reading.Unit(unit).People == people);
    }
}
