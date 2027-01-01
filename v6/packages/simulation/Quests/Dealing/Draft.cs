using Misfits.Core;
using Misfits.Fight;

namespace Misfits.Quests;

/// <summary>A card while it is being laid out: all places are found before the first foe is dealt.</summary>
internal sealed class Draft(Dice dice, Origin origin, Key<Difficulty> difficulty, QuestShape shape, QuestWish wish, int size, int level, int lastWeek)
{
    public Dice Dice { get; } = dice;
    public Origin Origin { get; } = origin;
    public Key<Difficulty> Difficulty { get; } = difficulty;
    public QuestShape Shape { get; } = shape;
    public QuestWish Wish { get; } = wish;
    public int Size { get; } = size;
    public int Level { get; } = level;
    public int LastWeek { get; } = lastWeek;
    /// <summary>The number of its wish.</summary>
    public int? Number { get; init; }
    public Line? Says { get; set; }
    public Seq<Finds.Loot>? Loot { get; set; }
    public Seq<Finds.Loot> Besides { get; set; } = [];
    /// <summary>Besides those its difficulty brings.</summary>
    public Seq<Key<FoeMod>> Mods { get; init; } = [];

    public Place Place { get; set; } = null!;
    public Key<Weather> Weather { get; set; }
    public int Hour { get; set; }
}
