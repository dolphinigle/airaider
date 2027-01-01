using Misfits.Core;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Events;

internal static class ContentRules
{
    /// <summary>The designer's (D-1103 point 4319).</summary>
    private static readonly Star LeastThatHurts = Star.Of(2);
    private static readonly (Gender A, Gender B)[] Pairs = [(Gender.Man, Gender.Man), (Gender.Woman, Gender.Woman), (Gender.Man, Gender.Woman), (Gender.Woman, Gender.Man)];

    public static void Add(Registry to) => to.Check<Event>((reading, row) => [.. OfHowItComes(row), .. OfStories(reading, row), .. row.Does.SelectMany(what => OfOutcome(reading, row, what))]);

    private static IEnumerable<string> OfHowItComes(Event row)
    {
        if (row.Comes == Comes.Random && row.Side is null) yield return "a random event is good or bad.";
        bool isNews = row.After.Count > 0 || row.Family is not null;
        if (row.Comes == Comes.Random && isNews) yield return "a random event comes after nothing.";
        if (row.Comes != Comes.Random && !isNews) yield return "nothing says when it comes.";
        if (row.Family is not null && row.When.Count + row.After.Count > 0) yield return "a family's event is found by the two, not by conditions.";
        if (row.Weight is < 1 or > 100 || row.Weight < 100 && row.Comes != Comes.Random) yield return "only a random event has a weight, of 1 to 100.";
    }

    private static IEnumerable<string> OfStories(Reading reading, Event row)
    {
        Story[] told = [.. row.Stories.Where(story => story.Off is null && !story.OnlyForAvatar)];
        if (told.Length == 0) yield return "no story of it may come.";
        foreach (string fault in row.Stories.SelectMany(OfStory)) yield return fault;
        if (row.Stories.Any(story => story.Brings.Count > 0 && story.Brings.Count != row.Does.OfType<BringsFind>().Count(find => find.IsSomebody))) yield return "\"brings\" says man or woman for each who comes, or nothing.";
        if (row.Family is not null != row.Stories.All(story => story.Fits is not null)) yield return "a family's stories say whom they fit, and only they.";
        if (row.Family is not null) yield break;
        if (row.Cast.A is null)
        {
            if (row.Cast.B is not null) yield return "there is a B and no A.";
            if (told.Any(story => story.A is not null)) yield return "a story names somebody, and nobody is cast.";
        }
        else if (told.All(story => story is { A: null, B: null }))
        {
            // Somebody has to be there, or gets something, and no story says who.
        }
        else if (row.Cast.B is null)
        {
            foreach (Gender gender in Enum.GetValues<Gender>().Where(gender => !row.When.Any(AsksForLooks) && !told.Any(story => story.A == gender))) yield return $"it has no story for A, a {gender}.";
        }
        else
        {
            // A pair whose only story is off is passed over, and that is meant.
            foreach ((Gender a, Gender b) in Pairs.Where(pair => !row.Stories.Any(story => (story.A, story.B) == (pair.A, pair.B)))) yield return $"it has no story for A, a {a}, and B, a {b}.";
        }

        // A story about somebody's looks may be a man's alone, or a woman's.
        bool AsksForLooks(Condition asked) => asked is HasBody || asked is HasTrait has && reading.Find(has.Trait)?.Group == TraitGroup.Looks;
    }

    private static IEnumerable<string> OfStory(Story story)
    {
        bool isNamed = story.A is not null || story.B is not null || story.C is not null;
        if (isNamed && (story.Crowd is not null || story.Poses.All is not null)) yield return "a story is about somebody named or about a crowd.";
        if (!isNamed && (story.Poses.A is not null || story.Poses.B is not null || story.Poses.C is not null)) yield return "somebody has a pose, and nobody is named.";
    }

    private static IEnumerable<string> OfOutcome(Reading reading, Event row, Outcome what)
    {
        Affects? of = what switch
        {
            MovesWork work => work.Of,
            MovesMorale morale => morale.Of,
            MovesTerror terror => terror.Of,
            TeachesThem xp => xp.Of,
            MovesRecoveryOf recovery => recovery.Of,
            HurtsThem hurts => hurts.Of,
            _ => null,
        };
        if (of is Affects.A or Affects.AAndB && row.Cast.A is null || of is Affects.B or Affects.AAndB && row.Cast.B is null) yield return $"it is done to {of}, and nobody is cast.";
        if (what is HurtsThem && of is not (Affects.A or Affects.B)) yield return "it hurts one: A or B.";
        if (what is HurtsThem && (row.Star < LeastThatHurts || row.Does.OfType<HurtsThem>().Count() > 1)) yield return $"one wound, and only from {LeastThatHurts} up.";
        if (what is HealsSomebody && !row.When.OfType<SomebodyIsHurt>().Any()) yield return "it heals somebody: ask SomebodyIsHurt.";
        if (what is MovesFavour favour && favour.Of is null == favour.OrOf is null) yield return "favour is a faction's, or else that of any or of our land's.";
        if (what is BringsQuest quest && quest.Prize == Prize.Good != quest.Good is not null) yield return "a quest for a good says which.";
        if (what is BringsFind find && find.OneOf.Any(skill => reading.Find(skill)?.LeastStar > row.Star)) yield return "nobody of its stars has one of these skills for sure.";
        if (what is BringsItem { Star: { } star } item && reading.Find(item.Kind)?.Stars.Contains(star) == false) yield return $"{item.Kind} never has {star}.";
        if (what is TiesThem ties && !row.When.OfType<CouldBecomeTied>().Any(asked => asked.As == ties.As)) yield return "two become so only when they are halfway there: ask CouldBecomeTied.";
        if (what is LaysOnQuests lays && reading.Find(lays.What) is { } condition && (condition.On switch
        {
            LiesOn.Land => lays is not { Land: not null, Enemy: null, Country: null },
            LiesOn.Enemy => lays is not { Land: null, Enemy: not null, Country: null },
            LiesOn.Country => lays is not { Land: null, Enemy: null, Country: not null },
            _ => lays is not { Land: null, Enemy: null, Country: null },
        })) yield return $"{lays.What} lies on {condition.On}: it says which, and nothing else.";
    }
}
