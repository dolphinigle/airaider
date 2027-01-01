using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>What somebody did that can't be seen of them afterwards.</summary>
/// <param name="Began">The week in which they became a merc or thrall.</param>
/// <param name="BestStar">Of the skills they came with.</param>
public sealed record Deeds(int Began, Star BestStar)
{
    /// <summary>Weeks at work for others.</summary>
    public int Loans { get; init; }
    public int Quests { get; init; }
    /// <summary>In how many weeks one after the other they were on a quest, up to the last of them.</summary>
    public int QuestsInARow { get; init; }
    public int? LastQuest { get; init; }
    /// <summary>Items that made them a little different.</summary>
    public int ItemsOfChange { get; init; }
    /// <summary>The week in which they first struck down a foe.</summary>
    public int? FirstKill { get; init; }
    /// <summary>Since their last quest.</summary>
    public Seq<Injury> Healed { get; init; } = [];
    /// <summary>What they did this week and get a name for when it ends.</summary>
    public Seq<Key<Epithet>> Done { get; init; } = [];
}

/// <summary>A nickname, said between the first name and the last.</summary>
public abstract record Nickname;

/// <summary>One of those written for everybody like them.</summary>
/// <param name="Voice">Who they are like: an archetype, of a thrall a disposition.</param>
/// <param name="Names">The list it is from.</param>
/// <param name="Craft">The skill or way of fighting it goes by. None: the list goes by nothing.</param>
/// <param name="Number">Of the few there are, from 0.</param>
public sealed record WrittenNickname(Standing As, string Voice, Gender Gender, string Names, string? Craft, int Number) : Nickname;

/// <summary>What the epithet is called in the list: every written name is somebody else's already.</summary>
public sealed record NameInTheList(Key<Epithet> Epithet) : Nickname;

public sealed record NicknameFromAi(string Says) : Nickname;

/// <summary>What somebody is called for it, in a text. Only who reads the written names knows; for anybody else it is what the list says.</summary>
public sealed record OwnEpithet(Id<Unit> Unit, Key<Epithet> Epithet) : Said;

public sealed record Earned(Key<Epithet> Epithet, int Week, Nickname Name);

/// <param name="All">The oldest first.</param>
/// <param name="Picked">The player wants this one shown. None: the newest.</param>
public sealed record OwnEpithets(Seq<Earned> All, Key<Epithet>? Picked)
{
    public static readonly OwnEpithets None = new([], null);

    public bool Has(Key<Epithet> epithet)
    {
        foreach (Earned one in All)
            if (one.Epithet == epithet) return true;
        return false;
    }

    public Earned? Shown => All.LastOrDefault(one => Picked is null || one.Epithet == Picked);
}

/// <summary>Who was the first of all to earn one.</summary>
public sealed record FirstToEarn(Id<Unit> Unit, int Week);

internal static class EpithetState
{
    public static readonly TablePen<Id<Unit>, Deeds> Deeds = new("deeds", 1);
    /// <summary>Kept as long as anybody knows them, wherever they are.</summary>
    public static readonly TablePen<Id<Unit>, OwnEpithets> Earned = new("epithets", 1);
    public static readonly TablePen<Key<Epithet>, FirstToEarn> First = new("first-epithets", 1);
}
