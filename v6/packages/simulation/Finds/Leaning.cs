using Misfits.Core;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>What is promised about somebody under a cover.</summary>
internal static class Leaning
{
    /// <summary>What was asked for, then the skill that goes with their stars, then what else is dealt, then what the notices ask. The earlier one wins.</summary>
    public static Seq<Lean> LeansFor(this Reading reading, Dice dice, NewFind wanted, Source from)
    {
        FindNumbers numbers = reading.The<FindNumbers>();
        List<Lean> leans = [.. wanted.Leans];
        if (wanted.Star >= numbers.PromisedFrom && !leans.OfType<SkillLean>().Any(lean => lean.Strength == numbers.Sure))
            leans.Add(new SkillLean(numbers.Sure, dice.Pick([.. reading.Defs<Skill>().Where(skill => skill.LeastStar <= wanted.Star && (wanted.OneOf.Count == 0 || wanted.OneOf.Contains(skill.Key)))]).Key, wanted.Star));
        if (wanted.HasMoreLeans && wanted.Star >= numbers.PromisedFrom) DealMore(reading, dice, wanted.Star, leans);
        AskFor(reading, dice, wanted.Kind, from, leans);
        // As the card shows them: skills first, the most stars before the others.
        return leans.OrderBy(lean => lean is not SkillLean).ThenByDescending(lean => (lean as SkillLean)?.AtLeast).ToSeq();
    }

    private static void DealMore(Reading reading, Dice dice, Star star, List<Lean> leans)
    {
        FindNumbers numbers = reading.The<FindNumbers>();
        MoreLeans more = reading.Defs<MoreLeans>().Where(row => row.From <= star).MaxBy(row => row.From)!;
        List<Lean> dealt = [];
        for (int left = dice.Pick(more.HowMany); left > 0; left--)
        {
            Key<Strength> strength = dice.Pick(more.Strengths);
            if (dice.Chance(numbers.AboutSkill)) AddSkill(strength, isForFighting: dice.Chance(numbers.AboutFighting));
            else AddOther(strength, dice.Pick(numbers.AboutElse));
        }
        // Nobody fights with two skills, so a second promise of one would be none.
        bool hasFighting = leans.Any(IsForFighting);
        foreach (Lean lean in dealt.Where(lean => !leans.Any(other => IsAboutTheSame(lean, other))).ToArray())
        {
            if (hasFighting && IsForFighting(lean)) continue;
            hasFighting |= IsForFighting(lean);
            leans.Add(lean);
        }

        void AddSkill(Key<Strength> strength, bool isForFighting)
        {
            Star atLeast = dice.Pick(more.Stars);
            Skill[] open = [.. reading.Defs<Skill>().Where(skill => skill.Group == SkillGroup.Combat == isForFighting && skill.LeastStar <= atLeast && !dealt.OfType<SkillLean>().Any(lean => lean.Skill == skill.Key))];
            if (open.Length > 0) dealt.Add(new SkillLean(strength, dice.Pick(open).Key, atLeast));
        }

        void AddOther(Key<Strength> strength, LeanAbout about)
        {
            Lean lean = about switch
            {
                LeanAbout.People => new PeopleLean(strength, dice.Pick(reading.Defs<People>(), people => people.Weight).Key),
                LeanAbout.Gender => new GenderLean(strength, dice.Pick(Enum.GetValues<Gender>())),
                _ => new TraitLean(strength, dice.Pick([.. reading.Defs<Trait>().Where(trait => trait.Group == TraitGroup.Body)]).Key),
            };
            if (!dealt.Any(other => IsAboutTheSame(lean, other))) dealt.Add(lean);
        }

        bool IsForFighting(Lean lean) => lean is SkillLean { Skill: var skill } && reading.Def(skill).Group == SkillGroup.Combat;
        bool IsAboutTheSame(Lean a, Lean b) => (a, b) switch
        {
            (SkillLean one, SkillLean other) => one.Skill == other.Skill,
            (TraitLean one, TraitLean other) => one.Trait == other.Trait || reading.Def(one.Trait).Opposite == other.Trait,
            _ => a.GetType() == b.GetType(),
        };
    }

    /// <summary>What the notice of the building asks for that looks for people of this kind.</summary>
    private static void AskFor(Reading reading, Dice dice, FindKind kind, Source from, List<Lean> leans)
    {
        if (reading.SearcherFor(kind) is not { } searcher) return;
        Wish wish = reading.WishOf(searcher);
        bool isTheirs = from.Building == searcher;
        if (isTheirs && wish.Skill is { } skill) AskForSkill(reading, dice, skill, leans);
        if (reading.SuretyOf(searcher) is not { } surely || !isTheirs && !wish.ForAll) return;
        if (wish.Peoples.Count > 0 && !leans.OfType<PeopleLean>().Any()) leans.Add(new PeopleLean(surely, dice.Pick(wish.Peoples)));
        if (wish.Genders.Count > 0 && !leans.OfType<GenderLean>().Any()) leans.Add(new GenderLean(surely, dice.Pick(wish.Genders)));
    }

    /// <summary>In place of a sure one, with its stars; is there none, besides. Whoever surely has it already is what was asked for.</summary>
    private static void AskForSkill(Reading reading, Dice dice, Key<Skill> skill, List<Lean> leans)
    {
        FindNumbers numbers = reading.The<FindNumbers>();
        SkillLean[] sure = [.. leans.OfType<SkillLean>().Where(lean => lean.Strength == numbers.Sure)];
        if (sure.Any(lean => lean.Skill == skill)) return;
        SkillLean? instead = sure.Length > 0 ? dice.Pick(sure) : null;
        leans.RemoveAll(lean => lean == instead || lean is SkillLean other && other.Skill == skill);
        Star least = reading.Def(skill).LeastStar is var own && own > numbers.PromisedFrom ? own : numbers.PromisedFrom;
        leans.Add(new SkillLean(numbers.AskedSkill, skill, instead is { AtLeast: var stars } && stars > least ? stars : least));
    }
}
