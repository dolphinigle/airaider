using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>What somebody is called for a deed. No two people who are with us, or retired, are called the same.</summary>
public static class Naming
{
    /// <summary>All that are written for somebody like them.</summary>
    internal static Seq<Nickname> WrittenFor(Reading reading, Id<Unit> unit, Epithet epithet)
    {
        Unit who = reading.Unit(unit);
        string voice = who.Standing == Standing.Thrall ? reading.DispositionOf(unit).Name : who.Archetypes[0].Name;
        string? craft = CraftOf(reading, unit, epithet);
        return Enumerable.Range(0, Epithet.NamesEach).Select(number => (Nickname)new WrittenNickname(who.Standing, voice, who.Gender, epithet.NamesAre, craft, number)).ToSeq();
    }

    internal static Nickname Pick(Reading reading, Dice dice, Epithet epithet, Seq<Nickname> written)
    {
        Nickname[] free = [.. written.Where(name => !IsWorn(reading, name))];
        // One that says who they are may come twice: what it is called in the list only says what it is for.
        return free.Length > 0 ? dice.Pick(free) : epithet.SumsUpWho ? dice.Pick(written) : new NameInTheList(epithet.Key);
    }

    internal static bool IsWorn(Reading reading, Nickname name) => Worn(reading).Any(worn => worn is NicknameFromAi one && name is NicknameFromAi other ? one.Says.Equals(other.Says, StringComparison.OrdinalIgnoreCase) : worn == name);

    /// <summary>Also those that don't show now: the player may pick them again.</summary>
    internal static IEnumerable<Nickname> Worn(Reading reading) => reading.Of(EpithetState.Earned.Table)
        .Where(own => reading.Unit(own.Key).Standing is Standing.Merc or Standing.Thrall or Standing.Captive or Standing.Retired).SelectMany(own => own.Value.All).Select(one => one.Name);

    /// <summary>Everything the names of this epithet may go by, for whoever checks that all are written. Nothing: they go by nothing.</summary>
    public static IEnumerable<string> CraftsOf(this Reading reading, Epithet epithet)
    {
        IEnumerable<string> work = reading.Defs<Skill>().Where(skill => skill.Group != SkillGroup.Combat).Select(skill => skill.Key.Name), ways = reading.Defs<Style>().Select(style => style.Key.Name);
        return epithet.NamedBy switch
        {
            NamedBy.Nothing => [],
            NamedBy.BestAtWork => work,
            NamedBy.HowTheyFight => reading.Defs<Style>().Where(style => epithet.When.OfType<StruckDownBoss>().All(struck => (struck.FightingWith ?? style.Class) == style.Class)).Select(style => style.Key.Name),
            _ => work.Concat(ways),
        };
    }

    /// <summary>The skill, or the way of fighting, that the names go by.</summary>
    internal static string? CraftOf(Reading reading, Id<Unit> unit, Epithet epithet)
    {
        (Key<Skill> Key, OwnSkill Value)[] skills = [.. reading.SkillsOf(unit).Select(skill => (skill.Key, skill.Value)).OrderByDescending(skill => skill.Value.Level).ThenByDescending(skill => skill.Value.Star).ThenByDescending(skill => skill.Key == reading.Unit(unit).MainSkill)];
        return epithet.NamedBy switch
        {
            NamedBy.Nothing => null,
            NamedBy.Best => Said(skills[0].Key),
            NamedBy.BestAtWork => Said(skills.First(skill => !IsFighting(skill.Key)).Key),
            NamedBy.HowTheyFight => StyleFor(reading.AttackOf(unit).Class),
            NamedBy.MostTalent => Said(skills.MaxBy(skill => skill.Value.Star).Key),
            NamedBy.LeastTalent => Said(skills.MaxBy(skill => reading.BeyondTalent(skill.Value)).Key),
            NamedBy.ItsSkill => Said(epithet.Skill!.Value),
            _ => throw new ArgumentOutOfRangeException(nameof(epithet)),
        };

        bool IsFighting(Key<Skill> skill) => reading.Def(skill).Group == SkillGroup.Combat;
        string Said(Key<Skill> skill) => IsFighting(skill) ? StyleFor(skill) : skill.Name;

        // Their own way if it is one of that skill; whoever fights with another has the first there is.
        string StyleFor(Key<Skill> skill) => new[] { reading.AttackOf(unit).Style, reading.Unit(unit).OtherStyle }.FirstOrDefault(style => style is { } own && reading.Def(own).Class == skill)?.Name
            ?? reading.Defs<Style>().First(style => style.Class == skill).Key.Name;
    }
}
