using Misfits.Core;

namespace Misfits.Units;

/// <summary>One of somebody's own texts, as it stands.</summary>
public sealed record Written(Key<OwnText> Text, string Says);

/// <summary>Who somebody is, as the AI is told: enough to write about them or to draw them, and no number but their height.</summary>
/// <param name="BestSkills">Their main skill first.</param>
/// <param name="Words">What is written about them already. What the player wrote is told as it stands.</param>
public sealed record Described(
    FullName Name,
    Gender Gender,
    Key<People> People,
    Seq<Key<Skill>> BestSkills,
    Seq<Key<Trait>> Traits,
    Key<Background> Background,
    Seq<Key<Archetype>> Archetypes,
    Key<Look> Look,
    Key<Body> Body,
    int Height,
    Seq<Written> Words)
{
    /// <summary>None: they are no fighter.</summary>
    public Key<Style>? Style { get; init; }
    /// <summary>How a captive or thrall bears it.</summary>
    public Key<Disposition>? Disposition { get; init; }
    /// <summary>The player's own person: what is told of them says "you" (D-1103 point 4286).</summary>
    public bool IsYou { get; init; }
}

public static class Describer
{
    public static Described Describe(this Reading reading, Id<Unit> unit)
    {
        Unit who = reading.Unit(unit);
        IEnumerable<Key<Skill>> best = reading.SkillsOf(unit).OrderByDescending(skill => skill.Key == who.MainSkill).ThenByDescending(skill => skill.Value.Star).Select(skill => skill.Key);
        bool isBound = (who.Standing == Standing.Unmet ? who.MadeAs : who.Standing) is Standing.Captive or Standing.Thrall;
        return new(who.Name, who.Gender, who.People, best.Take(reading.The<UnitNumbers>().FromAi.BestSkills).ToSeq(), who.Traits, who.Background, who.Archetypes, who.Look, who.Body, who.Height,
            reading.WrittenOf(unit, (text, _) => text.Part is TextPart.Life or TextPart.Fight or TextPart.Speech or TextPart.Wishes))
        {
            Style = reading.AttackOf(unit).Style,
            Disposition = isBound ? reading.DispositionOf(unit) : null,
            IsYou = who.IsAvatar,
        };
    }

    /// <summary>Those of their own texts that are wanted, in their order.</summary>
    internal static Seq<Written> WrittenOf(this Reading reading, Id<Unit> unit, Func<OwnText, Writer, bool> which) => reading.OwnWordsOf(unit).Texts
        .Select(own => (Text: reading.Def(own.Key), Own: own.Value)).Where(one => which(one.Text, one.Own.By))
        .OrderBy(one => one.Text.Order).Select(one => new Written(one.Text.Key, one.Own.Says)).ToSeq();
}
