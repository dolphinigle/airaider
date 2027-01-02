using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Goals;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.NewGame;
using Misfits.Records;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The goals of the largest company: <c>--kit=goals</c> the menu, <c>goal:the-first-recruit</c> a card, <c>goal-done:the-first-upgrades</c> one that is done,
/// <c>goals:won</c> the achievements, a third of them earned, <c>goals:won:by-a-hair</c> one of them large,
/// <c>goal-corner</c> the seals on the fort, and <c>goal-corner-all</c> with the pointer on the first. Three more goals than in the save are on the list.
/// </summary>
internal static class GoalsTrial
{
    private const int OnList = 4;

    public static void Open(KitTools kit, OpenThings open, string view)
    {
        PlayedCompany company = new(kit, "full");
        while (company.Game.GoalsView() is { } goals && goals.Followed.Count < OnList) company.Does(goals.Others[0].Turns!);
        GoalActions acts = new(_ => { }, command => company.Does(command), () => { });
        string[] parts = view.Split(':');
        Key<Goal> goal = new(parts.ElementAtOrDefault(1) ?? "the-first-upgrades");
        switch (parts[0])
        {
            case "goals":
                AchievementsKept kept = new(SomeEarned(company.Game));
                GoalsPage page = new(kit, company.Playing, () => 46, kept, acts.Leads, one => GoalBox.Open(kit, open, acts, () => company.Game.GoalView(one)), one => AchievementBox.Open(kit, open, company.Game, one, kept), _ => { }, open.CloseTop);
                open.Open(page, Layer.Page);
                company.Shows(page);
                page.Turn(parts.Length > 1);
                if (parts.Length > 2) AchievementBox.Open(kit, open, company.Game, company.Game.AllAchievements().First(one => one.Epithet.Key.Name == parts[2]), kept);
                break;
            case "goal": GoalBox.Open(kit, open, acts, () => company.Game.GoalView(goal)); break;
            case "goal-done": GoalDoneBox.Open(kit, open, acts, () => Done(company.Game, goal)); break;
            case "goal-corner" or "goal-corner-all":
                FortPage fort = new(kit, _ => { });
                fort.CanPlay(company.Playing);
                fort.Ready += () =>
                {
                    fort.Show(company.Game.FortPageView(coming: null));
                    if (view.EndsWith("-all", StringComparison.Ordinal)) fort.Goals.Seals[0].EmitSignal(Control.SignalName.MouseEntered);
                };
                open.Open(fort, Layer.Page);
                break;
            default: throw new ArgumentOutOfRangeException(nameof(view), view, "The goals have no such view.");
        }
    }

    private static Profile SomeEarned(Reading game)
    {
        Random dice = new(7);
        return TrialProfile.Of([.. game.AllAchievements().Where(_ => dice.Next(3) == 0).Select(one => new ProfileEntry(Kept.NameOf(one.Epithet.Key), "The Iron Larks", 1 + dice.Next(200), DateTimeOffset.UnixEpoch)
            { With = new Dictionary<string, string> { [AchievementsKept.Who] = "Ilse", [AchievementsKept.Is] = dice.Next(2) == 0 ? "Merc" : "Thrall" } })]);
    }

    // In no save a goal has just been done: every goal that waits for it stands here as open.
    private static GoalDoneView Done(Reading game, Key<Goal> goal) =>
        game.GoalDoneView(goal) with { Opens = game.Defs<Goal>().Where(one => one.After.Contains(goal)).Select(one => game.GoalView(one.Key)).ToSeq() };
}
