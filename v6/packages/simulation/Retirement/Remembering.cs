using Misfits.Core;

namespace Misfits.Retirement;

/// <summary>How rare a memory is.</summary>
public enum MemoryRarity { Common, Uncommon, Rare, Epic, Legendary, Mythic }

/// <summary>Something they lived through, that a letter has words for.</summary>
/// <param name="With">What goes into those words: names, places, skills by what one does.</param>
/// <param name="Line">As their page of memories tells it. The AI reads it.</param>
public sealed record Remembered(Key<LetterMemory> Of, MemoryRarity Rarity, Seq<Slot> With, Line Line);

internal static class Remembering
{
    /// <summary>
    /// Everything Epic and rarer, and a few kinds besides, up to the most; the rarest of them, by chance among those as rare. If that is too little: others
    /// that are Rare, then one that is a last resort, then others that are Uncommon. Of one kind only one. In the letter the rarest stands first, and the older one
    /// before the newer.
    /// </summary>
    /// <param name="memories">The oldest first.</param>
    public static Seq<Remembered> WhatALetterTells(Reading reading, Dice dice, Seq<Remembered> memories)
    {
        RetirementNumbers numbers = reading.The<RetirementNumbers>();
        List<(Remembered Memory, int Age)> told = [];
        bool hasLastResort = false;
        foreach ((Remembered memory, int age) in dice.Shuffle(memories.Select((memory, age) => (memory, age))).OrderBy(one => Place(one.memory)).ThenByDescending(one => one.memory.Rarity))
        {
            if (told.Count >= (IsWorthTelling(memory) ? numbers.MostMemories : numbers.LeastMemories)) break;
            bool isLastResort = reading.Def(memory.Of).IsLastResort;
            if (memory.Rarity < MemoryRarity.Uncommon || told.Any(other => other.Memory.Of == memory.Of) || isLastResort && hasLastResort) continue;
            hasLastResort |= isLastResort;
            told.Add((memory, age));
        }
        return told.OrderByDescending(one => one.Memory.Rarity).ThenBy(one => one.Age).Select(one => one.Memory).ToSeq();

        bool IsWorthTelling(Remembered memory) => memory.Rarity >= MemoryRarity.Epic || reading.Def(memory.Of).IsToldLikeEpic;

        int Place(Remembered memory) => IsWorthTelling(memory) ? 0 : reading.Def(memory.Of).IsLastResort ? 2 : memory.Rarity == MemoryRarity.Rare ? 1 : 3;
    }
}
