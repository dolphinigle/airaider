using Misfits.Core;

namespace Misfits.Units;

/// <summary>What must be true of the rows about people, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<UnitNumbers>(OfNumbers);
        to.Check<GrowthNumbers>(OfGrowth);
        to.Check<OwnText>(OfOwnText);
        to.Check<WoundNumbers>((_, numbers) => Star.All.SequenceEqual(numbers.Fees.Keys) ? [] : ["\"fees\" needs one for each star."]);
        to.Check<AttributeKind>((_, attribute) => attribute.Each.Any(row => row.Stat == UnitsModule.Attribute.Name || row.Stat == UnitsModule.BornAttribute.Name) ? ["no attribute raises an attribute."] : OnlyTheirs(attribute.Each));
        to.Check<Passive>((_, passive) => OnlyTheirs(passive.Bonuses).Concat(NotWithBirth(passive.Bonuses)));
        to.Check<BonusRow>((_, row) => row.Stat == UnitsModule.BornAttribute.Name && row.Share != Share.None ? [$"{row.Stat} has only a \"plus\": somebody's main skill is dealt by it before they are there."] : []);
        to.Check<Commonness>((reading, one) => reading.Defs<Commonness>().Count(other => other.IsDefault) != 1 || one.Weight <= 0 ? ["one of them is the default, and each counts for something."] : []);
        to.Check<People>((_, people) => OnlyTheirs(people.Bonuses));
        to.Check<Trait>((_, trait) => OnlyTheirs(trait.Bonuses));
        to.Check<Background>((_, background) => OnlyTheirs(background.Bonuses).Concat(NotWithBirth(background.Bonuses)));
        to.Check<Trait>((reading, trait) => trait.Opposite is { } other && reading.Def(other).Opposite != trait.Key ? [$"its opposite {other} has another one."] : []);
        to.Check<Background>((_, background) => background.Suits.Count == 0 ? ["it suits no skill."] : []);
        to.Check<Body>((_, body) => body is { OfMan: null, OfWoman: null } ? ["nobody can have it."] : []);
        to.Check<Archetype>(OfArchetype);
        to.Check<Move>((_, move) => (move.Reach == Reach.FrontAndNext) != (move.HitOnNext > Share.None) ? ["\"hitOnNext\" is for a move that reaches front-and-next, and it needs it."] : []);
        to.Check<Style>((reading, style) => reading.Def(style.Class).Group != SkillGroup.Combat ? [$"{style.Class} is not for fighting."] : []);
    }

    // They are looked up for whoever has them, so they would never be found for anybody else.
    private static IEnumerable<string> OnlyTheirs(Seq<BonusRow> bonuses) => bonuses.Where(row => row.Whom is not null || row.When.Count > 0).Select(row => $"its {row.Stat} is for whoever has it, always: no \"whom\", no \"when\".");

    private static IEnumerable<string> NotWithBirth(Seq<BonusRow> bonuses) => bonuses.Any(row => row.Stat == UnitsModule.BornAttribute.Name) ? ["only peoples and traits change what somebody is born with."] : [];

    private static IEnumerable<string> OfNumbers(Reading reading, UnitNumbers numbers)
    {
        if (!Star.All.SequenceEqual(numbers.Mods.Keys)) yield return "\"mods\" needs a row for each star.";
        if (reading.Find(OwnText.Attack) is null) yield return $"what somebody calls their attack needs the text '{OwnText.Attack}'.";
        if (reading.Defs<Skill>().Max(skill => skill.LeastStar) > numbers.Stars.Keys.Last()) yield return "some skill needs more stars than are ever thrown.";
        foreach (TraitGroup group in numbers.Traits.SelectMany(odds => odds.Groups).GroupBy(group => group).Where(group => group.Count() > 1).Select(group => group.Key)) yield return $"{group} is thrown twice.";
        if (numbers.FromAi.LongestLine > numbers.LongestLine) yield return "\"fromAi\": its lines are no longer than the player's.";
        foreach (Key<Trait> height in new[] { numbers.Short, numbers.Tall })
            if (reading.Def(height).Group != TraitGroup.Height) yield return $"{height} is no height.";
    }

    private static IEnumerable<string> OfOwnText(Reading reading, OwnText text)
    {
        if (text.Longest <= 0 || text.FromAi is { } letters && (letters <= 0 || letters > text.Longest)) yield return "\"fromAi\" is from 1 to \"longest\": the AI writes no longer than the player may.";
        if (text.IsToDrawFrom && text.FromAi is null) yield return "somebody is drawn from it, so the AI has to be able to write it.";
        if (text.Heard is not null && text.Part != TextPart.Pose) yield return "only of a pose something is heard.";
    }

    private static IEnumerable<string> OfGrowth(Reading reading, GrowthNumbers numbers)
    {
        if (numbers.XpToRise.Any(xp => xp <= 0) || numbers.WeeksToRise.Any(weeks => weeks <= Amount.Zero) || numbers.PastStars.Any(share => share <= Share.None)) yield return "every level needs XP and weeks, and some XP is always left.";
        if (numbers.WeeksToRise.Count != numbers.XpToRise.Count + 1) yield return "\"weeksToRise\" goes one level further than \"xpToRise\".";
    }

    private static IEnumerable<string> OfArchetype(Reading reading, Archetype archetype) =>
    [
        .. archetype.Genders.Count == 0 ? ["nobody can be it."] : Array.Empty<string>(),
        .. reading.Def(archetype.Disposition).OnlyWhenPicked ? [$"nobody comes with the disposition {archetype.Disposition}."] : Array.Empty<string>(),
        .. archetype.Traits.Where(archetype.Clashes.Contains).Select(trait => $"it wants {trait} and clashes with it."),
        .. archetype.Traits.Where(trait => reading.Def(trait).Opposite is { } other && archetype.Traits.Contains(other)).Select(trait => $"it wants {trait} and its opposite."),
    ];
}
