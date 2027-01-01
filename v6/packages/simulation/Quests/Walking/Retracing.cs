using Misfits.Core;
using Misfits.Fight;

namespace Misfits.Quests;

/// <summary>Goes a quest that is over once more, room by room, out of what was told of it: for whoever shows it. Nothing is thrown and nothing worked out anew.</summary>
public static class Retracing
{
    /// <summary>How they stood at the door of each room they came to, and after it how they stood at the end.</summary>
    /// <param name="before">The game as they left.</param>
    /// <param name="facts">Of the whole week.</param>
    public static Seq<Walk> Retrace(this Reading before, SquadLeft left, Seq<Fact> facts)
    {
        Walk walk = new(left.Quest, left.Squad, 0, Share.All, Amount.Zero, []);
        Seq<Amount> most = before.Ready(walk).Select(fighter => fighter.MaxHp).ToSeq();
        Share costs = before.The<FoeNumbers>().Costs;
        List<Walk> all = [walk];
        foreach (Fact fact in facts.AsEnumerable())
            switch (fact)
            {
                case FightEnded fight:
                    walk = walk.Fought((FightRoom)left.Quest.Rooms[fight.Room], fight.Record) with { Fights = [.. walk.Fights, FightSummary.Of(fight.Room, fight.Bout, fight.Record)] };
                    Goes(fight.HpAfter);
                    break;
                case CheckDone { Room: var room, Tried: var tried }:
                    walk = walk.Checked(room, most, tried.IsPassed ? Share.All : Share.None, costs);
                    if (tried.IsPassed && room is PrizeRoom prize) walk = walk.With(prize.Prize);
                    Goes(tried.HpAfter);
                    break;
                case TreasureFound found:
                    walk = walk with { Rooms = walk.Rooms + 1, Gold = walk.Gold + found.Gold, Loot = [.. walk.Loot, .. found.Loot], End = WalkEnd.Won };
                    all.Add(walk);
                    break;
            }
        return all.ToSeq();

        // A wound of this week may have made their HP less than they had before, and only the week itself knew it.
        void Goes(Seq<Amount> hp) => all.Add(walk = walk with { Squad = walk.Squad.Zip(hp, (walker, has) => walker with { Hp = has }).ToSeq() });
    }
}
