using Misfits.Epithets;
using Misfits.Game.People;
using Misfits.Units;

namespace Misfits.Game.Goals;

/// <summary>The woodcut of an achievement that nobody has earned yet, as in the accepted mock (experiments/E-0736).</summary>
internal static class AchievementSigns
{
    private static readonly Dictionary<string, string> Own = new()
    {
        ["against-the-odds"] = "quest-and-route/difficulty",
        ["all-theory"] = "personality-and-mood/brave",
        ["already-friends"] = "what-a-unit-is-or-does/captive",
        ["butterfingers"] = "quest-and-route/quest-failed",
        ["by-a-hair"] = "what-a-unit-is-or-does/hurt",
        ["could-have-run"] = "what-a-unit-is-or-does/thrall",
        ["count-to-ten"] = "personality-and-mood/wrathful",
        ["even-the-dog-likes-them"] = "personality-and-mood/cruel",
        ["first-day"] = "prizes-and-items/recruit",
        ["follow-me-im-honest"] = "personality-and-mood/deceitful",
        ["for-rent"] = "personality-and-mood/proud",
        ["forgot-the-bag"] = "menus-and-layers/items",
        ["frying-pan"] = "skills-and-attributes/cooking",
        ["had-a-thought"] = "skills-and-attributes/intelligence",
        ["jack-of-all-trades"] = "prizes-and-items/skill-training",
        ["just-one-more"] = "personality-and-mood/temperate",
        ["last-word"] = "battle-items/venom-coating",
        ["late-bloomer"] = "prizes-and-items/raise-a-star",
        ["lucky-boot"] = "quest-and-route/hoard",
        ["made-for-them"] = "menus-and-layers/relics",
        ["never-good-at-it"] = "what-a-unit-is-or-does/studying",
        ["never-sat-down"] = "personality-and-mood/lazy",
        ["not-the-face"] = "injuries/face",
        ["nothing-left-to-learn"] = "what-a-unit-is-or-does/teaching",
        ["nowhere-to-run"] = "personality-and-mood/craven",
        ["one-good-arm"] = "injuries/arm",
        ["only-looked-at-the-monster"] = "personality-and-mood/lustful",
        ["patchwork"] = "quest-and-route/wounds",
        ["picked-the-lock"] = "personality-and-mood/honest",
        ["raised-their-voice"] = "personality-and-mood/calm",
        ["same-leg-again"] = "injuries/leg",
        ["sang-from-the-heart"] = "personality-and-mood/cynical",
        ["started-badly"] = "quest-and-route/fight",
        ["steady-hands"] = "personality-and-mood/reckless",
        ["the-big-speech"] = "personality-and-mood/quiet",
        ["the-brains"] = "skills-and-attributes/lore",
        ["the-genius"] = "prizes-and-items/raise-the-best-skill",
        ["the-hard-way"] = "battle-items/shrapnel-bomb",
        ["the-rental"] = "what-a-unit-is-or-does/on-loan",
        ["the-show-off"] = "personality-and-mood/humble",
        ["the-whole-army"] = "quest-and-route/boss",
        ["the-wrong-talent"] = "prizes-and-items/risky-new-skill",
        ["thunderclap"] = "abilities/heavy-attack",
        ["too-much-talent"] = "prizes-and-items/risky-star-raise",
        ["took-a-step-back"] = "personality-and-mood/stubborn",
        ["trusted-the-science"] = "personality-and-mood/zealous",
        ["twenty-years"] = "menus-and-layers/memories",
        ["wouldnt-hurt-a-fly"] = "personality-and-mood/kind",
    };

    public static string Of(Epithet epithet) => epithet.Skill is { } skill ? Signs.Of(skill)
        : epithet.When.OfType<HasBackground>().FirstOrDefault() is { } from && !Own.ContainsKey(epithet.Key.Name) ? "backgrounds/" + from.Background : Own[epithet.Key.Name];

    public static string Of(DeedGroup group) => group switch
    {
        DeedGroup.Quests => "menus-and-layers/quests",
        DeedGroup.Skills => "what-a-unit-is-or-does/studying",
        DeedGroup.AgainstTheirNature => "personality-and-mood/stubborn",
        DeedGroup.Backgrounds => "backgrounds/knight",
        _ => "menus-and-layers/memories",
    };
}
