// The campaign model: plain C#, no Godot types, knows nothing of the scene.
namespace TrialGodot;

public enum Phase { Jobs, Quest, Fight, Report }

public sealed class Campaign
{
    public int Week { get; private set; }
    public int Gold { get; private set; }
    public int Food { get; private set; }
    public int Wages { get; }
    public int QuestPay { get; }
    public int HuntFood { get; }
    public bool HunterAssigned { get; private set; }
    public bool QuestCommitted { get; private set; }
    public Phase Phase { get; private set; } = Phase.Jobs;
    public string LastReport { get; private set; } = "";

    readonly int week0, gold0, food0;

    public Campaign(int week, int gold, int food, int wages, int questPay, int huntFood)
    {
        week0 = week; gold0 = gold; food0 = food;
        Wages = wages; QuestPay = questPay; HuntFood = huntFood;
        Reset();
    }

    public void Reset()
    {
        Week = week0; Gold = gold0; Food = food0;
        HunterAssigned = false; QuestCommitted = false; Phase = Phase.Jobs; LastReport = "";
    }

    /// Food produced this week by the job board.
    public int FoodProduced => HunterAssigned ? HuntFood : 0;
    public int PreviewFood => Food + FoodProduced;
    public int PreviewGold(bool questWon) => Gold - Wages + (questWon ? QuestPay : 0);

    public bool ToggleHunter()
    {
        if (Phase != Phase.Jobs) return false;
        HunterAssigned = !HunterAssigned;
        return true;
    }

    public bool OpenQuest()
    {
        if (Phase != Phase.Jobs) return false;
        Phase = Phase.Quest;
        return true;
    }

    public bool BackToJobs()
    {
        if (Phase != Phase.Quest) return false;
        Phase = Phase.Jobs;
        return true;
    }

    public bool Send()
    {
        if (Phase != Phase.Quest) return false;
        QuestCommitted = true;
        Phase = Phase.Fight;
        return true;
    }

    /// End of the fight closes the week.
    public void Resolve(bool questWon)
    {
        if (Phase != Phase.Fight) return;
        int g0 = Gold, f0 = Food;
        Gold = PreviewGold(questWon);
        Food = PreviewFood;
        Week += 1;
        Phase = Phase.Report;
        LastReport =
            $"Week {Week} report\n\n" +
            $"Gold {g0} -> {Gold}   (quest +{(questWon ? QuestPay : 0)}, wages -{Wages})\n" +
            $"Food {f0} -> {Food}   (hunter +{FoodProduced})";
    }
}
