using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>Where the page of achievements shows it.</summary>
public enum DeedGroup { Quests, Skills, AgainstTheirNature, Backgrounds, LifeAtTheFort }

/// <summary>A skill, or for a fighter their way of fighting, that the written names of a deed go by.</summary>
public enum NamedBy
{
    /// <summary>It is the same whatever they do.</summary>
    Nothing,
    /// <summary>What they do best.</summary>
    Best,
    /// <summary>What they do best besides fighting.</summary>
    BestAtWork,
    HowTheyFight,
    /// <summary>That with the most stars.</summary>
    MostTalent,
    /// <summary>That in which they went furthest beyond what their stars allow.</summary>
    LeastTalent,
    /// <summary>The one the epithet is for.</summary>
    ItsSkill,
}

/// <summary>A rare nickname for one deed. What it is called here is only for the list: everybody gets a name of their own.</summary>
/// <param name="When">Said of A, who did it. One that hears a fact is looked at when that is told; all others as they stand when a week ends.</param>
[Words("name", "deed", "also-true")]
public sealed record Epithet(Key<Epithet> Key, int Order, DeedGroup Group, Seq<Condition> When) : IRow<Epithet>
{
    /// <summary>So many are written for each case.</summary>
    public const int NamesEach = 2;

    /// <summary>None: mercs and thralls both.</summary>
    public Standing? OnlyFor { get; init; }
    /// <summary>Else only the first who does it in a game gets it.</summary>
    public bool IsForSeveral { get; init; }
    public NamedBy NamedBy { get; init; }
    public Key<Skill>? Skill { get; init; }
    /// <summary>Where the names of several lie together. None: it has its own.</summary>
    public string? NamesOf { get; init; }
    /// <summary>What the first of a player's whole life wins them for the fort.</summary>
    public Key<Decoration>? Wins { get; init; }
    /// <summary>It says who they are, so nobody is told the deed when they name it.</summary>
    public bool SumsUpWho { get; init; }

    /// <summary>The list its written names are in.</summary>
    public string NamesAre => NamesOf ?? Key.Name;

    /// <summary>The fact it waits for, by its name.</summary>
    internal string? Hears => When.OfType<Told>().FirstOrDefault()?.Fact;
    /// <summary>It counts the others, so it is looked at after them.</summary>
    internal bool CountsOthers => When.Any(one => one is HasEpithets);
}

/// <param name="LongestName">Of one the AI thinks of, in letters.</param>
public sealed record EpithetNumbers(Key<EpithetNumbers> Key, int LongestName, int MostWords) : IRow<EpithetNumbers>;
