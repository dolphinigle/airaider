using Misfits.Core;
using Misfits.Items;
using Misfits.Quests;

namespace Misfits.Player;

/// <summary>Chooses a quest and who goes.</summary>
internal sealed class Captain(Hands hands)
{
    private static readonly Share GoodEnough = Share.Percent(60);

    private Reading Now => hands.Now;

    public void SendsASquad()
    {
        if (!Now.HasBoard()) return;
        hands.Do(new PickQuest(null));
        // An attack on the fort comes whether or not anybody likes the odds.
        var known = Now.Board().Select(quest => (Quest: quest, Chance: hands.Wait(Chances.OfCard, quest.Id))).Where(one => one.Chance is not null)
            .Where(one => one.Quest.Origin == Origin.AtHome || one.Chance!.Won >= GoodEnough).ToArray();
        if (known.OrderByDescending(one => one.Quest.Origin == Origin.AtHome).ThenByDescending(one => one.Quest.Budget).FirstOrDefault() is not { Quest: { } quest, Chance: { } chance }) return;
        if (!hands.Do(new PickQuest(quest.Id)) || !hands.Do(new AutoSquad(chance.Squad.Select(goer => goer.Unit).ToSeq()))) return;
        foreach (Goer goer in Now.PlanNow().Squad) hands.DoFirst(Now.OpenBattleItems().Select(item => new Pack(goer.Unit, item.Key)));
    }
}
