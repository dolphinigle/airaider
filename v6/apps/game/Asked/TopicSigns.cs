using Misfits.Core;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.People.Relics;
using Misfits.Game.People.Items;
using Misfits.Views;

namespace Misfits.Game.Asked;

/// <summary>The woodcut and the carving of everything that has a popup.</summary>
internal static class TopicSigns
{
    private static readonly HashSet<string> OwnMoods =
        ["a-friend-is-gone", "at-the-wedding", "broke-it-off", "divorced", "dumped", "family-is-gone", "fell-in-love", "good-riddance", "heartbroken", "kin-in-chains", "raided"];

    /// <param name="isGood">Of a mood without a picture of its own: whether it lifts them.</param>
    public static string Of(Topic thing, bool isGood = true) => thing switch
    {
        Topic.OfMark mark => Signs.Of(new MarkView(mark.Kind, mark.Key, default!), mark.Of),
        Topic.OfPeople people => Signs.Of(people.People),
        Topic.OfAttribute attribute => Signs.Of(attribute.Attribute),
        Topic.OfSkill skill => Signs.Of(skill.Skill),
        Topic.OfInjury injury => "injuries/" + injury.Kind,
        Topic.OfMood mood => OwnMoods.Contains(mood.Mood.Name) ? "moodlets/" + mood.Mood : Signs.Numbers + (isGood ? "good-mood" : "bad-mood"),
        Topic.OfBuilding building => Signs.Of(building.Building),
        Topic.OfNeed need => Of(need.Need),
        // A toggle looks like the good it uses, as everywhere.
        Topic.OfUpgrade => "buttons/upgrade",
        Topic.OfRelic => "menus-and-layers/relics",
        Topic.OfItem item => ItemLook.SignOf(item.Item.Kind.Name, item.Item.Star),
        Topic.OfDamage damage => "damage-types/" + damage.Kind,
        Topic.OfEnemyType type => "types/" + type.Type,
        Topic.OfMove move => FightSigns.Of(move.Move),
        Topic.OfChange change => FightSigns.Of(change.Mod),
        Topic.OfFoeMod mod => FightSigns.Of(mod.Mod),
        Topic.OfBattleItem item => "battle-items/" + item.Item,
        Topic.OfOwnBonus => Signs.Numbers + "prestige",
        Topic.OfFaction faction => "faction-marks/" + faction.Faction,
        Topic.OfCondition condition => Signs.Of(condition.Condition),
        _ => throw new ArgumentOutOfRangeException(nameof(thing), thing, "It has no sign."),
    };

    /// <summary>The icons of the needs have names of their own.</summary>
    public static string Of(Key<Misfits.Needs.Need> need) =>
        "needs/" + need.Name switch { "hygiene" => "baths", "clothing" => "clothes", "entertainment" => "fun", "quarters" => "room", "thrall-food" => "thralls-food", var name => name };

    public static string Of(FactView fact) => fact.Sign is { } own ? Of(own) : fact.Changes is { } changes ? RelicSigns.Of(changes) : fact.Is is { } thing ? Of(thing) : "goods/" + fact.Good;

    public static string Of(FactSign sign) => sign switch
    {
        FactSign.Work => Signs.Numbers + "work",
        FactSign.Effectiveness => Signs.Numbers + "effectiveness",
        FactSign.Tiles => "parts-of-the-build-menu-and-tabs/tiles",
        FactSign.Morale => Signs.Numbers + "morale",
        FactSign.Terror => Signs.Numbers + "terror",
        FactSign.Wage => Signs.Numbers + "wages",
        FactSign.Gold => Signs.Numbers + "gold",
        FactSign.Damage => Signs.Numbers + "damage",
        FactSign.Cooldown or FactSign.Weeks => "time/weeks-left",
        FactSign.Crit => Signs.Numbers + "critical-hit",
        FactSign.Hp => Signs.Numbers + "hp",
        FactSign.Love => "bonds/lovers",
        FactSign.BreakUp => "bonds/broke-up",
        FactSign.Child => "bonds/family",
        FactSign.Liked => "bonds/friends",
        FactSign.People => Signs.Is + "merc",
        FactSign.Prestige => Signs.Numbers + "prestige",
        FactSign.Favour => "paper-and-events/favour",
        FactSign.Quest => "quest-and-route/target",
        _ => throw new ArgumentOutOfRangeException(nameof(sign), sign, "It has no sign."),
    };

    /// <param name="building">Whose carving a need or an upgrade has.</param>
    /// <param name="tier">None: it doesn't stand.</param>
    public static CarvingOf Carved(Topic thing, Key<Misfits.Fort.BuildingKind>? building, int? tier) => thing switch
    {
        Topic.OfMark or Topic.OfPeople => CarvingOf.Popup("trait"),
        Topic.OfAttribute => CarvingOf.Popup("attribute"),
        Topic.OfSkill => CarvingOf.Popup("skill"),
        Topic.OfInjury => CarvingOf.Popup("injury"),
        Topic.OfMood => CarvingOf.Popup("mood"),
        Topic.OfRelic or Topic.OfItem => CarvingOf.Popup("item"),
        Topic.OfDamage or Topic.OfMove or Topic.OfChange => CarvingOf.Popup("fighting"),
        Topic.OfEnemyType or Topic.OfFoeMod => CarvingOf.Popup("enemy"),
        Topic.OfFaction => CarvingOf.Popup("faction"),
        Topic.OfCondition => CarvingOf.Popup("omen"),
        Topic.OfEpithet or Topic.OfOwnBonus => new("carvings/dialogs/criers", (int)Mood.Everyday, 3),
        _ => CarvingOf.Building(building!.Value.ToString(), tier),
    };
}
