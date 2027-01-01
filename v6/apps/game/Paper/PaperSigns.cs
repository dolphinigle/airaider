using Misfits.Events;
using Misfits.Finds;
using Misfits.Game.People;
using Misfits.Records;
using Misfits.Relations;

namespace Misfits.Game.Paper;

/// <summary>The woodcut beside what an event brought, and beside what is to come.</summary>
internal static class PaperSigns
{
    private const string Happens = "paper-and-events/", Prizes = "prizes-and-items/";

    public static string Of(Outcome? what, bool? isGood) => what switch
    {
        MovesGold { Way: Way.Down } => Signs.Numbers + "gold-lost",
        MovesGold => Signs.Numbers + "gold",
        MovesGood good => "goods/" + good.Good,
        RaidersTake taken => "goods/" + taken.Good,
        MovesWork => Signs.Numbers + "work",
        MovesOutput output => Signs.Of(output.Of),
        RuinsGoodsOfBuilding ruins => Signs.Of(ruins.Building),
        MovesNeed need => "needs/" + need.Need,
        RuinsGoodsOfNeed ruins => "needs/" + ruins.Need,
        MovesMorale => Signs.Numbers + "morale",
        MovesTerror => Signs.Numbers + "terror",
        TiesThem ties => "bonds/" + Of(ties.As),
        TeachesThem => Signs.Numbers + "experience",
        MovesTraining => Signs.Is + "trained-captive",
        MovesRecoveryOf => Signs.Is + "in-a-sickbed",
        HurtsThem => Signs.Is + "hurt",
        BringsFind find => Prizes + Of(find.Kind),
        BringsItem => "menus-and-layers/items",
        MovesFavour => Happens + "favour",
        MovesQuestPay => "quest-and-route/mostly-gold",
        HardensQuest => "quest-and-route/difficulty",
        LaysOnQuests lays => Signs.Of(lays.What),
        FillsBoard from => "faction-marks/" + from.From,
        BringsQuest => Happens + "extra-quest",
        _ => Happens + (isGood switch { true => "good-event", false => "bad-event", null => "story" }),
    };

    public static string Of(Foreseen what) => what switch
    {
        SeasonBegins begins => "time/" + begins.Season,
        ThreatEnds { Threat: Runaway } => Signs.Is + "on-the-run",
        ThreatEnds => "quest-and-route/raid",
        LessonEnds ends => Signs.Of(ends.Skill),
        SideQuestsLapse => "time/weeks-left",
        ChildComes { From: ChildStage.Expected } => Happens + "kin-found",
        ChildComes => Happens + "someone-joins",
        ComesBack => Signs.Is + "on-vacation",
        _ => "time/next-event",
    };

    private static string Of(Bond bond) => bond switch
    {
        Bond.Friends or Bond.BestFriends => "friends",
        Bond.Rivals or Bond.SwornEnemies => "rivals",
        Bond.Lovers or Bond.Engaged or Bond.Married => "lovers",
        Bond.FormerCouple => "broke-up",
        _ => "family",
    };

    private static string Of(FindKind kind) => kind switch
    {
        FindKind.Relic => "blueprint",
        FindKind.Chest => "lootbox",
        FindKind.Captive => "captive",
        _ => "recruit",
    };
}
