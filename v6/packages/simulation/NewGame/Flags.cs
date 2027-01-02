using Misfits.Core;

namespace Misfits.NewGame;

internal static class Flags
{
    /// <summary>Any flag whose colours are far enough apart to see what is on it.</summary>
    public static Flag Deal(this Dice dice, Reading reading)
    {
        FlagNumbers numbers = reading.The<FlagNumbers>();
        FlagDie keeps = numbers.Dealt;
        Seq<FlagColour> colours = reading.Defs<FlagColour>();
        (FlagColour Cloth, FlagColour Second, FlagColour Emblem)[] seen =
        [
            .. from cloth in colours
               from second in colours
               where Apart(cloth, second) >= keeps.Cloths
               from emblem in colours
               where Apart(emblem, cloth) >= keeps.OnCloth && Apart(emblem, second) >= keeps.OnSecond
               select (cloth, second, emblem),
        ];
        (FlagColour clothOf, FlagColour secondOf, FlagColour emblemOf) = dice.Pick(seen);
        int size = keeps.Smallest + numbers.SizeStep * dice.Below((keeps.Largest - keeps.Smallest) / numbers.SizeStep + 1);
        return new(dice.Pick(reading.Defs<FlagPattern>()).Key, dice.Pick(reading.Defs<FlagEmblem>()).Key, clothOf.Key, secondOf.Key, emblemOf.Key, size);
    }

    private static int Apart(FlagColour one, FlagColour other) => Math.Abs(one.Brightness - other.Brightness);
}
