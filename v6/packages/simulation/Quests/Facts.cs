using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;

namespace Misfits.Quests;

/// <summary>A card is new on the board.</summary>
/// <param name="Wish">The number of the wish it was dealt for.</param>
public sealed record CardDealt(Id<Quest> Quest, Amount Budget, int? Wish);

public sealed record BoardDealt(Seq<CardDealt> Cards) : Fact;

public enum Ending { Won, Lost, LeftUndone, TakenAway }

/// <summary>A card is off the board.</summary>
public sealed record QuestGone(Quest Quest, Ending How) : Fact;

/// <summary>The squad is on its way.</summary>
/// <param name="Without">Whose battle item stayed at home, since its goods were gone.</param>
public sealed record SquadLeft(Quest Quest, Seq<Walker> Squad, Seq<Goer> Without) : Fact;

/// <param name="Room">Its number, from 0.</param>
public sealed record RoomEntered(Id<Quest> Quest, int Room) : Fact;

/// <param name="Record">Every blow of it.</param>
/// <param name="HpAfter">Of the squad, in their order, once they have rested.</param>
public sealed record FightEnded(Id<Quest> Quest, int Room, Bout Bout, BattleRecord Record, Seq<Amount> HpAfter) : Fact;

/// <summary>Whoever failed at a wound is wounded: Units tells that.</summary>
public sealed record CheckDone(Quest Quest, CheckRoom Room, Tried Tried) : Fact;

/// <param name="Curio">The key of the curio, or of the other one who stands there.</param>
public sealed record CurioMet(Key<Place> Place, string Curio) : Fact;

public sealed record PrizeFound(Loot Prize) : Fact;

public sealed record TreasureFound(Amount Gold, Seq<Loot> Loot) : Fact;

/// <summary>The squad is home, and all it found is in the stores.</summary>
/// <param name="Gold">What came home of it.</param>
/// <param name="Why">What made it more or less than they found.</param>
public sealed record QuestEnded(Walk Walk, Amount Gold, Seq<Bonus> Why) : Fact;

/// <summary>After the end, once everything about it is told.</summary>
public sealed record QuestWon(Quest Quest) : Fact;
