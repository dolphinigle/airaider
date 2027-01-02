using Misfits.Core;
using Misfits.Finds;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>Everything that lies unopened, the best first, and how many people wait for a word (concept-art.md, "Fortune").</summary>
/// <param name="AtOnce">So many can be opened together.</param>
/// <param name="Waiting">All on the waiting list, those who were sent away too: until the week ends they can be called back.</param>
/// <param name="AwaitAnswer">Those of them who weren't sent away.</param>
public sealed record FortuneView(Seq<FindView> Finds, int AtOnce, int Waiting, int AwaitAnswer);

/// <summary>A find as its cover shows it. Who or what is under it nobody is told.</summary>
/// <param name="Chest">Which of the chests of its star it looks like, from 1. Of everything else 0.</param>
public sealed record FindView(Id<Find> Id, FindKind Kind, Star Star, CoverView Cover, int Chest, Seq<LeanView> Leans, SourceView From);

/// <param name="Of">The skill or the people it is made for, by its key. None: a plain one.</param>
/// <param name="IsSecond">They sit and don't stand; a captive is tied and not caged; a relic is veiled and not wrapped.</param>
public sealed record CoverView(string? Of, bool IsSecond);

/// <summary>Something that is promised about somebody.</summary>
/// <param name="Mark">Of a trait or a background.</param>
/// <param name="Chance">How sure it is.</param>
public sealed record LeanView(Lean Of, MarkView? Mark, Line Name, Share Chance);

public enum SourceKind { Quest, SideQuest, Building, Faction, Prestige, Event }

/// <param name="Of">Which building or faction, by its key.</param>
public sealed record SourceView(SourceKind Kind, string? Of, Line Says);

public static class FortuneShown
{
    private static readonly Derived<TheGame, FortuneView> All = new("fortune", (reading, _) =>
        new(reading.Unopened().Select(reading.FindView).ToSeq(), reading.The<FindNumbers>().AtOnce, reading.WhoWaits().Count, reading.WhoWaits().Count(one => !one.Waiting.IsTurnedAway)));

    public static FortuneView FortuneView(this Reading reading) => reading.Get(All);

    internal static FindView FindView(this Reading reading, Find find)
    {
        (Lean? of, bool isSecond) = Covering.CoverOf(find);
        string? made = of switch { SkillLean skill => skill.Skill.Name, PeopleLean people => people.People.Name, _ => null };
        bool isChest = find.Kind == FindKind.Chest;
        return new(find.Id, find.Kind, find.Star, isChest ? new(null, IsSecond: false) : new(made, isSecond), isChest ? find.Picture + 1 : 0, find.Leans.Select(lean => Of(reading, lean)).ToSeq(), From(find.From));
    }

    private static LeanView Of(Reading reading, Lean lean)
    {
        Share chance = reading.Def(lean.Strength).Chance;
        return lean switch
        {
            SkillLean skill => new(lean, null, reading.NameOf(skill.Skill), chance),
            PeopleLean people => new(lean, null, reading.NameOf(people.People), chance),
            GenderLean gender => new(lean, null, gender.Gender == Gender.Man ? Line.Of("people/man") : Line.Of("people/woman"), chance),
            TraitLean trait => OfMark(reading.TraitMark(trait.Trait)),
            BackgroundLean background => OfMark(new(MarkKind.Background, background.Background.Name, reading.NameOf(background.Background))),
            _ => throw new ArgumentOutOfRangeException(nameof(lean)),
        };

        LeanView OfMark(MarkView mark) => new(lean, mark, mark.Name, chance);
    }

    // Who gives something for a side quest or a step of the Prestige ladder says so themselves; what is left comes from an event.
    internal static SourceView From(Source from) => from switch
    {
        { Building: { } building } => new(SourceKind.Building, building.Name, from.Says),
        { Giver: { } giver } => new(SourceKind.Faction, giver, from.Says),
        { WeWereThere: true } => new(SourceKind.Quest, null, from.Says),
        _ => from.Says.Key.Split('/')[0] switch
        {
            "prestige" => new(SourceKind.Prestige, null, Line.Of("fortune/from-prestige")),
            "trade" => new(SourceKind.SideQuest, null, from.Says),
            _ => new(SourceKind.Event, null, from.Says),
        },
    };
}
