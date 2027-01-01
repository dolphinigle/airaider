using Misfits.Core;

namespace Misfits.Vacation;

/// <summary>Who has nothing to do, and who of them is on vacation and uses almost nothing.</summary>
public sealed class VacationModule : Module
{
    /// <summary>Straight before anybody eats: then it is known who worked, and who is a merc since this week.</summary>
    public static readonly Step CountIdle = new("idle counted", Holidays.Count);

    public override void Add(Registry to)
    {
        to.Says<GivesVacation>();
        to.Says<TakesThrallsOnVacation>();
        to.Says<SparesTheIdle>();
        to.Numbers<VacationNumbers>("vacation/numbers");
        to.Part(VacationState.Idle.Table);
        to.Part(VacationState.Stays.Table);
        to.Part(VacationState.Counted.Part);
        to.Fact<WasOnVacation>();
        to.Check<GivesVacation>((_, gives) => gives.ByTier.Count == 0 || gives.ByTier.Any(places => places < 0) ? ["it says how many places each tier has."] : []);
        Holidays.Add(to);
    }
}
