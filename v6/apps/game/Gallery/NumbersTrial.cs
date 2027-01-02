using Misfits.Core;
using Misfits.Game.Screens;
using Misfits.Fort;
using Misfits.Game.Asked;
using Misfits.Needs;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People.Spirits;
using Misfits.Game.WeekEnd;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Gallery;

/// <summary>"morale" and "terror", with "morale-good" for who gets one of its goods; "end-week", "end-week-new" for a company that has just begun.</summary>
internal static class NumbersTrial
{
    public static void OpenSpirits(KitTools kit, OpenThings open, string view)
    {
        Reading game = Company(kit, "full");
        SpiritsPage page = new(kit, Of(game), view.StartsWith("terror", StringComparison.Ordinal) ? Units.Standing.Thrall : Units.Standing.Merc, _ => { }, _ => { }, open.CloseTop);
        open.Open(page, Layer.Page);
        Forecast coming = game.Forecast();
        page.Show(game.FortPageView(coming), coming);
        if (view.EndsWith("-good", StringComparison.Ordinal)) page.AskFirst();
    }

    public static void OpenEndWeek(KitTools kit, OpenThings open, string view)
    {
        Reading game = view == "end-week-new" ? Company(kit, null) : Company(kit, view == "end-week-old" ? "old" : "full");
        EndWeekPage page = new(kit, new(Of(game), _ => { }, _ => { }), _ => new(Share.Percent(58), Share.Percent(35), []), open.CloseTop, open.CloseTop);
        open.Open(page, Layer.Page);
        Forecast coming = game.Forecast();
        page.Show(game.FortPageView(coming), coming);
    }

    /// <summary>"topic-trait" and so on: somebody of the company has it, or it stands in the fort.</summary>
    public static void OpenTopic(KitTools kit, OpenThings open, string view)
    {
        Reading game = Company(kit, view is "topic-not-built" or "topic-toggle-for-sale" ? null : "full");
        Forecast coming = game.Forecast();
        PersonView avatar = game.Roster()[0];
        Topic topic = view["topic-".Length..] switch
        {
            "trait" => new Topic.OfMark(MarkKind.Character, "brave", Units.Gender.Man),
            "love" => new Topic.OfMark(MarkKind.Character, "lustful", Units.Gender.Woman),
            "looks" => new Topic.OfMark(MarkKind.Body, "handsome", Units.Gender.Woman),
            "background" => new Topic.OfMark(MarkKind.Background, avatar.Marks[0].Key, avatar.Gender),
            "style" => new Topic.OfMark(MarkKind.Style, "melee/two-handed-heavy", Units.Gender.Man),
            "people" => new Topic.OfPeople(new("elf")),
            "attribute" => new Topic.OfAttribute(new("charisma")),
            "skill" => new Topic.OfSkill(new("cooking")),
            "injury" => new Topic.OfInjury(new("chest"), new(8), 1),
            "mood" => new Topic.OfMood(new("got-married"), null),
            "need" => new Topic.OfNeed(new("food")),
            "not-built" => new Topic.OfBuilding(game.Defs<Misfits.Fort.BuildingKind>().First(kind => game.Standing(kind.Key) is null).Key),
            "toggle" => new Topic.OfUpgrade(game.Defs<Misfits.Fort.UpgradeKind>().First(kind => kind.Group == Misfits.Fort.UpgradeGroup.WorkToggle && Misfits.Fort.Upgrading.HasUpgrade(game, kind.Key)).Key),
            "toggle-for-sale" => new Topic.OfUpgrade(game.Defs<Misfits.Fort.UpgradeKind>().First(kind => kind.IsToggle && game.Standing(kind.Building) is not null && !Misfits.Fort.Upgrading.HasUpgrade(game, kind.Key)).Key),
            "relic" => game.RelicsPage().First(one => one.Card.Holder is not null).Card is var card ? new Topic.OfRelic(card.Relic, card.Thing) : null!,
            "item" => new Topic.OfItem(Misfits.Items.Inventory.Inventoried(game)[0].Item),
            "damage" => new Topic.OfDamage(new("frost")),
            "enemy-type" => new Topic.OfEnemyType(new("zombies")),
            "ability" => new Topic.OfMove(new("cleave")),
            "attack-change" => new Topic.OfChange(new("heavy")),
            "foe-mod" => new Topic.OfFoeMod(new("vampiric")),
            "faction" => new Topic.OfFaction(new("elven-woods")),
            "condition" => new Topic.OfCondition(new("blood-moon")),
            "epithet" => new Topic.OfEpithet(new("by-a-hair")),
            "battle-item" => new Topic.OfBattleItem(new("venom-coating")),
            "service" => new Topic.OfBuilding(new("mess-hall")),
            _ => new Topic.OfBuilding(new("kitchen")),
        };
        TopicPopups.Open(kit, open, new(one => game.TopicView(one, game.FortPageView(coming), coming), _ => { }, _ => { }, _ => { }, _ => { }, need => (game.BuildingFor(need), game.Def(need).Whose), one => game.Def(one), one => game.Def(one), _ => { }), topic);
    }

    /// <summary>Whoever leads the foes of the hardest quest on the board.</summary>
    public static void OpenEnemy(KitTools kit, OpenThings open)
    {
        Reading game = Company(kit, "quest");
        EnemyPageView enemy = game.QuestBoardView().Notices.Select(notice => game.LeaderPage(notice.Id)!).MaxBy(one => (one.Rank, one.Against.Count, one.Level))!;
        EnemyPopup.Open(kit, open, game, new(ContentHere.Folder, "en"), enemy);
    }

    private static Playing Of(Reading game) => new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { });

    private static Reading Company(KitTools kit, string? name)
    {
        Reading game = name is null ? SomeCompany.New() : SomeCompany.Of(name);
        kit.Book.Game = game;
        return game;
    }
}
