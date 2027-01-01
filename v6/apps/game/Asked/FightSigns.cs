using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Game.Asked;

/// <summary>Which woodcut stands for a move, a change of an attack or a mod of a foe. Those that nobody has drawn have the one that says nearest the same.</summary>
internal static class FightSigns
{
    private static readonly Dictionary<string, string> Moves = new()
    {
        ["area-dot"] = "abilities/area-damage-over-time",
        ["pure-dot"] = "abilities/pure-damage-over-time",
        ["slow-pure-dot"] = "abilities/slow-damage-over-time",
        ["dot"] = "abilities/pure-damage-over-time",
        ["berserk"] = "attack-changes/berserking",
        ["execute"] = "attack-changes/executioner",
        ["guard"] = "attack-changes/guarded",
        ["heal"] = "quest-and-route/heals",
        ["empower"] = "abilities/inspire",
        ["mark"] = "marks-in-a-fight/marked",
        ["spikes"] = "quest-and-elite-mods/thorns",
        ["stun"] = "marks-in-a-fight/stunned",
        ["weaken"] = "marks-in-a-fight/weakened",
    };

    private static readonly Dictionary<string, string> Changes = new()
    {
        ["element"] = "damage-types/fire",
        ["strengthening"] = "marks-in-a-fight/strengthened",
        ["stunning"] = "marks-in-a-fight/stunned",
        ["weakening"] = "marks-in-a-fight/weakened",
    };

    private static readonly Dictionary<string, string> Mods = new()
    {
        ["fast"] = "attack-changes/quick",
        ["poisonous"] = "attack-changes/poisonous",
        ["resistant"] = "quest-and-elite-mods/ironclad",
        ["strong"] = "attack-changes/potent",
        ["tough"] = "company-numbers/hp",
        ["weakened"] = "marks-in-a-fight/weakened",
    };

    public static string Of(Key<Move> move) => Moves.GetValueOrDefault(move.Name, "abilities/" + move);
    public static string Of(Key<Mod> change) => Changes.GetValueOrDefault(change.Name, "attack-changes/" + change);
    public static string Of(Key<FoeMod> mod) => Mods.GetValueOrDefault(mod.Name, "quest-and-elite-mods/" + mod);
}
