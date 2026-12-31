using Misfits.Core;

namespace Misfits.Quests;

/// <summary>A card is new on the board.</summary>
/// <param name="Wish">The number of the wish it was dealt for.</param>
public sealed record CardDealt(Id<Quest> Quest, Amount Budget, int? Wish);

public sealed record BoardDealt(Seq<CardDealt> Cards) : Fact;

public enum Ending { Won, Lost, LeftUndone, TakenAway }

/// <summary>A card is off the board.</summary>
public sealed record QuestGone(Quest Quest, Ending How) : Fact;
