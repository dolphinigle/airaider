using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>What must be true of the looks, so that everybody the game can make has exactly one, and it can be seen, heard and named.</summary>
internal static class LookRules
{
    private const char HighestGrade = '4';

    private static readonly Standing[] Drawn = [Standing.Merc, Standing.Thrall];
    /// <summary>In how many rows of grades a look stands.</summary>
    private static readonly Derived<TheGame, ImmutableSortedDictionary<Key<Look>, int>> Graded = new("where looks are graded", (reading, _) =>
        reading.Defs<LookGrades>().SelectMany(grades => grades.Looks).GroupBy(look => look).ToImmutableSortedDictionary(look => look.Key, look => look.Count()));

    public static void Add(Registry to)
    {
        to.Check<Look>((reading, look) => [.. WhoTheyAre(reading, look), .. WhatTheyDo(reading, look), .. OfSounds(reading, look)]);
        to.Check<AttackSounds>(OfAttack);
        to.Check<LookGrades>(OfGrades);
        to.Check<People>(HasLooks);
        to.Check<Heights>((_, heights) => heights.Lowest <= heights.ShortUpTo && heights.ShortUpTo < heights.TallFrom && heights.TallFrom <= heights.Highest ? [] : ["its four heights must rise."]);
        to.Check<Heritage>((reading, heritage) => heritage.Lists.Count == 0 ? ["it names no list."] : heritage.Lists.Where(list => reading.Def(list).People != heritage.People).Select(list => $"the list {list} is of another people."));
        to.Check<Skill>((reading, skill) => skill.Group == SkillGroup.Combat && reading.Defs<StandInSounds>().Count(sounds => sounds.Class == skill.Key) != 1 ? ["it needs one row in units/stand-in-sounds."] : []);
    }

    private static IEnumerable<string> WhoTheyAre(Reading reading, Look look)
    {
        if (!reading.Def(look.Body).Fits(look.Gender)) yield return $"the body {look.Body} is not for a {look.Gender}.";
        if (look.Heritage is { } heritage ? reading.Def(heritage).People != look.People : reading.Defs<Heritage>().Any(one => one.People == look.People))
            yield return $"\"heritage\" must be one of the {look.People}'s, or none where that people has none.";
        if (!Drawn.Contains(look.For)) yield return "it is for a merc or a thrall.";
        if (look.For == Standing.Merc ? look.Dispositions.Count > 0 : look.Archetypes.Count > 0) yield return "a merc's look goes by \"archetypes\", a thrall's by \"dispositions\".";
        if (reading.Get(Graded, default).GetValueOrDefault(look.Key) != 1) yield return "it needs its grades once in units/look-grades.";
        if (look.Colours.Any(colour => !IsColour(colour))) yield return "a colour is written #4b4fa8.";
        if (reading.Defs<Heights>().Count(heights => heights.People == look.People && heights.Gender == look.Gender && heights.Lowest <= look.Height && look.Height <= heights.Highest) != 1)
            yield return $"{look.Height} cm is outside its row of units/heights.";
    }

    private static bool IsColour(string colour) => colour is ['#', .. { Length: 6 } digits] && digits.All(char.IsAsciiHexDigitLower);

    private static IEnumerable<string> WhatTheyDo(Reading reading, Look look)
    {
        if (look.Skill is null == look.Style is null) yield return "it has a skill or a style, one of them.";
        if (look.Skill is { } skill && reading.Def(skill).Group == SkillGroup.Combat) yield return $"{skill} is for fighting: it needs a style.";
        if (look.Style is { } style && !Fits(reading.Def(style), look.People)) yield return $"no {look.People} fights as {style}.";
    }

    private static bool Fits(Style style, Key<People> people) => style.Peoples.Count == 0 || style.Peoples.Contains(people);

    private static IEnumerable<string> OfSounds(Reading reading, Look look) =>
    [
        .. WrongPart(reading, FigurePart.Work, look.Sounds.Work),
        .. WrongPart(reading, FigurePart.Beside, look.Sounds.WorkBeside),
        .. WrongPart(reading, FigurePart.Beside, look.Sounds.Leisure),
    ];

    private static IEnumerable<string> OfAttack(Reading reading, AttackSounds attack) =>
    [
        .. WrongPart(reading, FigurePart.Start, attack.Start),
        .. WrongPart(reading, FigurePart.Blow, attack.Blow),
        .. WrongPart(reading, FigurePart.Touches, attack.Touches),
        .. attack.Along.SelectMany(sound => WrongPart(reading, FigurePart.Along, sound)),
    ];

    private static IEnumerable<string> WrongPart(Reading reading, FigurePart part, Key<FigureSound>? sound) =>
        sound is { } heard && reading.Def(heard).Part != part ? [$"{heard} is no sound for {part}."] : [];

    private static IEnumerable<string> OfGrades(Reading reading, LookGrades grades)
    {
        if (grades.Looks.Count == 0) return ["it has no looks."];
        LookGroup group = reading.Def(grades.Looks[0]).Group;
        Seq<Look> looks = reading.Get(Looks.Of, group);
        if (!looks.Select(look => look.Key).ToHashSet().SetEquals(grades.Looks)) return ["its looks are not those of one group, all of them."];
        return group.For == Standing.Merc
            ? OfEverybody(grades, grades.Archetypes, reading.Defs<Archetype>().Where(one => CanBe(one, group)).Select(one => one.Key), looks.SelectMany(look => look.Archetypes))
            : OfEverybody(grades, grades.Dispositions, reading.Defs<Disposition>().Select(one => one.Key), looks.SelectMany(look => look.Dispositions));
    }

    private static bool CanBe(Archetype archetype, LookGroup group) => archetype.Genders.Contains(group.Gender) && (archetype.Peoples.Count == 0 || archetype.Peoples.Contains(group.People));

    /// <summary>Everybody who can be of this group gets one of its looks and has a grade for each.</summary>
    private static IEnumerable<string> OfEverybody<TWho>(LookGrades grades, ImmutableSortedDictionary<Key<TWho>, string> graded, IEnumerable<Key<TWho>> everybody, IEnumerable<Key<TWho>> dealt)
    {
        Key<TWho>[] who = [.. everybody.Order()];
        if (!who.SequenceEqual(dealt.Order())) yield return "not everybody who can be of this group gets one of its looks, and only one.";
        if (!who.SequenceEqual(graded.Keys.Order())) yield return "it doesn't grade everybody who can be of this group, or somebody who can't.";
        foreach ((Key<TWho> one, string digits) in graded)
            if (digits.Length != grades.Looks.Count || digits.Any(digit => digit is < '0' or > HighestGrade)) yield return $"{one} needs a grade from 0 to {HighestGrade} for each look.";
    }

    private static IEnumerable<string> HasLooks(Reading reading, People people) =>
        from gender in Enum.GetValues<Gender>()
        from standing in Drawn
        from does in reading.Defs<Skill>().Where(skill => skill.Group != SkillGroup.Combat).Select(skill => (Skill: (Key<Skill>?)skill.Key, Style: (Key<Style>?)null))
            .Concat(reading.Defs<Style>().Where(style => Fits(style, people.Key)).Select(style => (Skill: (Key<Skill>?)null, Style: (Key<Style>?)style.Key)))
        where reading.Get(Looks.Of, new(people.Key, gender, standing, does.Skill, does.Style)).Count == 0
        select $"there is no look for a {standing} ({gender}) of {(object?)does.Skill ?? does.Style}.";
}
