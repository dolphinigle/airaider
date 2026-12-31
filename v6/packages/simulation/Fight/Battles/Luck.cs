using Misfits.Core;

namespace Misfits.Fight;

/// <summary>What chance does in a fight, and that is little: when each foe first acts, and which hits are critical.</summary>
public abstract class Luck
{
    /// <summary>Everything as it is on average, for a chance to be shown. Every hit is a little critical.</summary>
    public static readonly Luck Average = new AverageLuck();

    /// <summary>Of one fight, thrown: each one's own dice, so one more act of Ann's never changes Bera's luck.</summary>
    public static Luck Thrown(DiceBox dice, long quest, int room) => new ThrownLuck(dice, quest, room);

    internal abstract Time FirstAct(Who foe, Time longest);

    /// <summary>How critical this hit is: all, not at all, or on average.</summary>
    internal abstract Share Critical(Who who, Share chance);

    private sealed class AverageLuck : Luck
    {
        internal override Time FirstAct(Who foe, Time longest) => longest * Share.Percent(50);
        internal override Share Critical(Who who, Share chance) => chance;
    }

    private sealed class ThrownLuck(DiceBox dice, long quest, int room) : Luck
    {
        private const string Purpose = "fight";
        private readonly Dictionary<Who, Dice> _ofEach = [];

        internal override Time FirstAct(Who foe, Time longest) => new(1 + Of(foe).Below(longest.Milliseconds));
        internal override Share Critical(Who who, Share chance) => chance > Share.None && Of(who).Chance(chance) ? Share.All : Share.None;

        private Dice Of(Who who) => _ofEach.TryGetValue(who, out Dice? own) ? own : _ofEach[who] = dice(Purpose, quest, room, (long)who.Side, who.Number);
    }
}
