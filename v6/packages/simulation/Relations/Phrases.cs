using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>Somebody on the list of who is what to one of us.</summary>
/// <param name="Unit">None: a relative who never lived here.</param>
/// <param name="What">"father of Bera, good friend".</param>
/// <param name="Feeling">None: they aren't here, so nothing goes on between them.</param>
public sealed record Relation(Id<Unit>? Unit, Said Name, Line What, Feeling? Feeling);

/// <param name="Colleagues">So many more are here who mean nothing to them.</param>
public sealed record Relationships(Seq<Relation> All, int Colleagues);

/// <summary>Somebody of a family in a text, also one who never was one of us: by whatever they are called when it is read.</summary>
public sealed record OnTree(Id<Person> Person) : Said;

/// <summary>What two people are to each other, in a few words: the same wherever it is said.</summary>
public static class Phrases
{
    private static readonly Derived<Id<Unit>, Relationships> List = new("who is what to them", ListFor);

    /// <summary>What the first is to the second: "father of Bera, good friend".</summary>
    public static Line Phrase(this Reading reading, Id<Unit> a, Id<Unit> b)
    {
        Somebody of = new(b);
        Gender gender = reading.Unit(a).Gender;
        Line? standing = Standing(reading.PairAt(a, b), gender);
        if (reading.KinTie(a, b) is { } tie) return With(OfKin(reading, tie, gender, of), WhereIs(reading, a), standing);
        if (standing is not null) return Line.Of("relations/is-what", ("what", standing), ("who", of));
        RelationNumbers numbers = reading.The<RelationNumbers>();
        if (Math.Min(reading.WeeksWithUs(a), reading.WeeksWithUs(b)) < numbers.JustMet) return Line.Of("relations/just-met", ("who", of));
        Amount opinion = reading.OpinionOf(a, b);
        return opinion >= numbers.OnTerms ? Line.Of("relations/on-good-terms", ("who", of))
            : opinion <= -numbers.OnTerms ? Line.Of("relations/on-bad-terms", ("who", of)) : Line.Of("relations/colleague", ("who", of));
    }

    /// <summary>For their page: their partner, their family, then whoever they feel most about. Those who are away come last.</summary>
    public static Relationships RelationshipsOf(this Reading reading, Id<Unit> unit) => reading.Get(List, unit);

    internal static Said CalledOnTree(this Reading reading, Id<Person> person) => reading.Person(person) is var who && who.Unit is { } unit ? new Somebody(unit) : new Word($"{who.Outside!.Name.Given} {who.Outside.Name.Family}".TrimEnd());

    private static Relationships ListFor(Reading reading, Id<Unit> unit)
    {
        Id<Unit>[] others = [.. reading.Company().Where(other => other != unit)];
        Amount leastSaid = reading.The<RelationNumbers>().OnTerms;
        (Id<Unit> Unit, Feeling Feeling)[] felt = [.. others.Select(other => (other, reading.Between(other, unit)))
            .Where(one => one.Item2 is { Kin: not null } or { Romance: not null } or { Status: not Status.None } || one.Item2.Opinion >= leastSaid || one.Item2.Opinion <= -leastSaid)
            .OrderByDescending(one => one.Item2.Romance is { IsCouple: true }).ThenByDescending(one => one.Item2.Kin is not null).ThenByDescending(one => Math.Abs(one.Item2.Opinion.Hundredths))];
        IEnumerable<Relation> here = felt.Select(one => new Relation(one.Unit, new Somebody(one.Unit), reading.Phrase(one.Unit, unit), one.Feeling));
        IEnumerable<Relation> retired = reading.EverySideOf(unit).Where(side => side.Pair is { StillSince: not null, IsTie: true } && reading.KinTie(side.Other, unit) is null)
            .Select(side => new Relation(side.Other, new Somebody(side.Other), With(reading.Phrase(side.Other, unit), WhereIs(reading, side.Other)), Feeling: null));
        IEnumerable<Relation> family = reading.RelativesOf(unit).Where(relative => relative.Unit is not { } one || !reading.IsOfTheCompany(one)).Select(relative =>
            new Relation(relative.Unit, reading.NameOf(relative.Person), relative.Unit is { } one ? reading.Phrase(one, unit)
                : With(OfKin(reading, relative.Tie, reading.GenderOf(relative.Person), new Somebody(unit)), Line.Of("relations/not-with-us")), Feeling: null));
        return new(here.Concat(retired).Concat(family).ToSeq(), others.Length - felt.Length);
    }

    private static Line OfKin(Reading reading, Key<Tie> tie, Gender gender, Said of) => Line.Of("relations/is-what", ("what", reading.NameFor(tie, gender)), ("who", of));

    private static Line With(Line first, params ReadOnlySpan<Line?> more)
    {
        foreach (Line? one in more)
            if (one is not null) first = Line.Of("relations/and", ("first", first), ("more", one));
        return first;
    }

    private static Line? Standing(Pair pair, Gender gender) => pair.Romance?.Stage switch
    {
        RomanceStage.Lovers => Line.Of("relations/lover"),
        RomanceStage.Engaged => gender == Gender.Man ? Line.Of("relations/fiance") : Line.Of("relations/fiancee"),
        RomanceStage.Married => gender == Gender.Man ? Line.Of("relations/husband") : Line.Of("relations/wife"),
        RomanceStage.FormerLovers => Line.Of("relations/former-lover"),
        RomanceStage.FormerSpouses => gender == Gender.Man ? Line.Of("relations/former-husband") : Line.Of("relations/former-wife"),
        _ => pair.Status switch
        {
            Status.SwornEnemies => Line.Of("relations/sworn-enemy"),
            Status.Rivals => Line.Of("relations/rival"),
            Status.Friends => Line.Of("relations/friend"),
            Status.GoodFriends => Line.Of("relations/good-friend"),
            Status.BestFriends => Line.Of("relations/best-friend"),
            _ => null,
        },
    };

    /// <summary>Of whoever isn't a merc here: what became of them.</summary>
    private static Line? WhereIs(Reading reading, Id<Unit> unit) => reading.Unit(unit) switch
    {
        { Standing: Units.Standing.Merc } => null,
        { Standing: Units.Standing.Thrall } => Line.Of("relations/a-thrall"),
        { Standing: Units.Standing.Captive } => Line.Of("relations/a-captive"),
        { Standing: Units.Standing.Retired } => Line.Of("relations/retired"),
        { LeftBy: Departure.Dismissed } => Line.Of("relations/dismissed"),
        { LeftBy: Departure.Sold } => Line.Of("relations/sold"),
        { LeftBy: Departure.Escaped } => Line.Of("relations/escaped"),
        { LeftBy: Departure.LetGo } => Line.Of("relations/set-free"),
        { LeftBy: Departure.HandedOver } => Line.Of("relations/handed-over"),
        { Standing: Units.Standing.Gone } => Line.Of("relations/left-us"),
        _ => Line.Of("relations/not-with-us"),
    };
}
