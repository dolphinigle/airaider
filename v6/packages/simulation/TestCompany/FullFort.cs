using System.Collections.Immutable;
using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Events;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Modules;
using Misfits.Needs;
using Misfits.NewGame;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Relics;
using Misfits.Retirement;
using Misfits.Stock;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Work;
using Place = Misfits.Quests.Place;

namespace Misfits.TestCompany;

/// <summary>
/// A company as big as the rules allow, made by a script, and one that is forty years old besides (docs/design/v6-build.md section 1). Whatever
/// a screen or a week costs is measured here. A new system puts here what it has at its fullest.
/// </summary>
public static class FullFort
{
    public const int Mercs = 21, Thralls = 42, Retired = 100, Gone = 2_000, News = 700;
    private const int Tiles = 36, OnVacation = 4, Relics = 60, SpareRooms = 5, Unopened = 40, Waiting = 10, Weeks = 4, LowestSkill = 8, HighestSkill = 21, PlentyInStock = 20_000, EnoughForAll = 100_000_000, Squad = 4;

    private static readonly Lazy<TestGame> Model = new(() => Fill(new([.. GameModules.All(), new AllHandsModule()])));
    private static readonly Lazy<TestGame> OldModel = new(() => Age(Model.Value.Copy()));

    public static TestGame New() => Model.Value.Copy();

    /// <summary>The same company. Those who have left are the only difference, and nobody asks for them.</summary>
    public static TestGame VeryOld() => OldModel.Value.Copy();

    private static TestGame Fill(TestGame game)
    {
        game.Do(change => change.Christen());
        game.Do(change =>
        {
            change.Found([Company.Dormitory, Company.WorkYard, new("gate"), new("war-room")]);
            change.OpenAllOfTheGround();
        });
        game.Do(change => change.HasHadItsFirstWeek());
        Stock(game, EnoughForAll);
        TheFactionsTeachUs(game);
        BuildAll(game);
        TheFactionsLikeUs(game);
        PeopleCome(game);
        Outfit(game);
        SeatAll(game);
        FillFortune(game);
        ThingsHappen(game);
        Stock(game, PlentyInStock);
        FillTheBoard(game);
        BecomeFamous(game);
        NewsMovesMuch(game);
        // Nothing is done yet, so every step is still looked for.
        game.Do(change => change.BeginGoals([]));
        return game;
    }

    private static void Stock(TestGame game, double much) => game.Hold([("gold", much), ("prestige", 100_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, much))]);

    private static void BuildAll(TestGame game)
    {
        foreach (BuildingKind building in game.Now.Defs<BuildingKind>().OrderBy(kind => kind.Stands != Stands.OnGround))
        {
            if (game.Now.Standing(building.Key) is null) game.Do(change => Build(change, building.Key));
            game.Do(change => change.MayBeRaised(building.Key));
            while (game.Now.Refuse(new RaiseTier(building.Key)) is null) game.Must(new RaiseTier(building.Key));
            Stock(game, EnoughForAll); // with each tier of the Gate Prestige is counted anew
            if (building.HasTiles) game.Must(new BuyTiles([new(building.Key, Tiles)]));
        }
        // Some need another first.
        for (bool isNew = true; isNew;)
        {
            isNew = false;
            foreach (UpgradeKind upgrade in game.Now.Defs<UpgradeKind>())
                if (game.Now.Upgrade(upgrade.Key) is null && game.Now.Refuse(new BuyUpgrade(upgrade.Key)) is null)
                {
                    game.Must(new BuyUpgrade(upgrade.Key));
                    isNew = true;
                }
        }
        foreach (Key<BuildingKind> housing in new[] { Company.Dormitory, Company.Prison })
            for (int room = 0; room < SpareRooms * (housing == Company.Prison ? 2 : 1); room++) game.Do(change => Build(change, housing));
        foreach (Decoration decoration in game.Now.Defs<Decoration>())
        {
            game.Do(change => change.Win(decoration.Key));
            if (game.Now.FreeSpots(decoration.Key) is { Count: > 0 } free) game.Must(new PutUp(decoration.Key, free[0]));
        }
    }

    private static void TheFactionsTeachUs(TestGame game) => game.Do(change =>
    {
        change.SettleAt(change.Now.Defs<Place>().First(place => change.Now.CantSettle(place.Key) is null).Key);
        foreach (Faction faction in change.Now.Defs<Faction>())
            foreach (FirstKind blueprint in new[] { FirstKind.PeopleBlueprint, FirstKind.BuildingBlueprint }) change.GiveFirst(faction.Key, new(blueprint));
    });

    /// <summary>As much as they can, so that each asks for the most work and gives the most; and as many wars and pacts run as there can be.</summary>
    private static void TheFactionsLikeUs(TestGame game)
    {
        game.Do(change =>
        {
            foreach (Faction faction in change.Now.Defs<Faction>()) change.AddFavour(faction.Key, Amount.Of(1_000), Line.Of("test/from"));
        });
        Seq<Faction> factions = game.Now.Defs<Faction>();
        for (int pair = 0; pair < game.Now.The<FactionNumbers>().Between.Most; pair++) game.Between(factions[pair * 2].Key, factions[pair * 2 + 1].Key, new("war"), Weeks * 2);
    }

    /// <summary>Upstairs as long as it may, since what must be below has only that.</summary>
    private static void Build(Change change, Key<BuildingKind> building)
    {
        BuildingKind kind = change.Now.Def(building);
        Spot where = kind.Stands == Stands.OnGround ? change.Now.PlacesFor(building)[0]
            : change.Now.Openable().OrderByDescending(place => place.Floor > Spot.Ground).First(place => place.Floor < Spot.Ground || kind.Stands == Stands.Anywhere);
        change.Place(building, change.Now.Standing(building)?.Tier ?? 1, where);
    }

    private static void PeopleCome(TestGame game)
    {
        Id<Unit>[] all = [.. Enumerable.Range(0, Mercs + Thralls).Select(number => game.Joins(number < Mercs ? Standing.Merc : Standing.Thrall))];
        game.Do(change =>
        {
            foreach (Id<Unit> unit in all)
                change.Put(UnitState.Skills, unit, change.Now.SkillsOf(unit).ToImmutableSortedDictionary(skill => skill.Key, skill => skill.Value with { Level = LowestSkill + (unit.Number + skill.Key.Name.Length) % (HighestSkill - LowestSkill + 1) }));
        });
    }

    private static void Outfit(TestGame game)
    {
        Seq<Id<Unit>> people = game.Now.Company();
        game.Do(change =>
        {
            for (int number = 0; number < Relics; number++) change.OpenRelic(change.MakeRelic(change.Dice("full fort", number), Star.Highest, Amount.Of(1), Line.Of("test/from")));
            foreach (ItemKind item in change.Now.Defs<ItemKind>())
                foreach (Star? star in item.Stars.Select(star => (Star?)star).DefaultIfEmpty(null))
                    foreach (Key<Skill>? skill in item.NamesSkill == NamesSkill.Never ? [null] : change.Now.Defs<Skill>().Select(skill => (Key<Skill>?)skill.Key)) change.GiveItem(new(item.Key, star, skill));
            foreach (Id<Unit> unit in people)
                foreach (MoodKind mood in change.Now.Defs<MoodKind>().Take(3)) change.GiveMood(unit, mood.Key);
        });
        foreach ((Relic relic, Id<Unit> unit) in game.Now.Relics().Zip(people))
            if (game.Now.Refuse(new GiveRelic(relic.Id, unit)) is null) game.Must(new GiveRelic(relic.Id, unit));
    }

    /// <summary>Every seat is taken by the best who is still free, as long as anybody is. A few mercs stay idle for the Holiday Room.</summary>
    private static void SeatAll(TestGame game)
    {
        Seq<Id<Unit>> resting = game.Now.Mercs().Take(OnVacation).ToSeq();
        // There aren't hands for all, and without guards much can't happen.
        foreach (Seat seat in game.Now.Defs<BuildingKind>().OrderByDescending(building => building.Can.OfType<GivesControl>().Any()).SelectMany(building => building.Jobs.Select(job => new Seat(building.Key, job.Name))).ToArray())
            while (game.Now.FreeSeats(seat) > 0 && game.Now.Candidates(seat).FirstOrDefault(one => game.Now.SeatOf(one.Unit) is null && !resting.Contains(one.Unit)) is { } best)
                game.Must(new GiveJob(best.Unit, seat));
        foreach (Key<BuildingKind> building in game.Now.Buildings().Select(building => building.Kind).ToArray())
        {
            SetAuto auto = new(building, IsAuto: true);
            if (game.Now.Refuse(auto) is null) game.Must(auto);
        }
    }

    /// <summary>Finds of all kinds lie unopened, some people wait for a word, and the notices ask for something.</summary>
    private static void FillFortune(TestGame game)
    {
        FindKind[] kinds = Enum.GetValues<FindKind>();
        Source from = new(Line.Of("test/from"), WeWereThere: false);
        game.Do(change =>
        {
            for (int number = 0; number < Unopened; number++) change.AddCovered(new(kinds[number % kinds.Length], Star.Of(4)) { Level = HighestSkill, HasMoreLeans = true }, from);
            for (int number = 0; number < Waiting; number++) change.AddCovered(new(kinds[number % 2], Star.Of(4)), from);
        });
        foreach (Find find in game.Now.Unopened().Where(find => find.Unit is not null).Take(Waiting).ToArray()) game.Must(new OpenFinds([find.Id]));
        foreach (string building in new[] { "inn", "captive-market" }) game.Must(new SetWish(new(building), new(new("cooking"), [new("elf"), new("orc")], [Gender.Man], ForAll: true)));
    }

    /// <summary>The Prison is full of captives too; some are hurt, some on a quest or on loan.</summary>
    private static void ThingsHappen(TestGame game)
    {
        while (game.Now.FreePens() > 0) game.Joins(Standing.Captive);
        foreach (Id<Unit> captive in game.Now.Captives()) game.Do(change => change.MoveObedience(captive, new(change.Now.ObedienceNeeded(captive).Hundredths * (captive.Number % 5) / 4)));
        foreach ((int number, Id<Unit> unit) in game.Now.Company().Index())
            if (number % 8 == 7) game.Hurt(unit, 1);
        Id<Unit>[] workers = [.. game.Now.Mercs().Where(unit => game.Now.SeatOf(unit) is not null)];
        game.Do(change =>
        {
            foreach (Id<Unit> unit in workers.Take(Squad)) change.SetDuty(unit, new(DutyKind.OnQuest, change.Now.Week() + 2));
        });
    }

    /// <summary>All that can lie on the quests does, the board has the hardest there are, and a full squad with its battle items is ready.</summary>
    private static void FillTheBoard(TestGame game)
    {
        game.Do(change =>
        {
            int last = change.Now.Week() + Weeks;
            foreach (QuestCondition condition in change.Now.Defs<QuestCondition>())
                change.Lay(condition.On switch
                {
                    LiesOn.Land => new(condition.Key, last) { Land = change.Now.Defs<Land>()[0].Key },
                    LiesOn.Country => new(condition.Key, last) { Country = change.Now.Defs<Country>()[0].Key },
                    LiesOn.Enemy => new(condition.Key, last) { Enemy = change.Now.Defs<Place>()[0].Enemy },
                    _ => new(condition.Key, last),
                });
        });
        game.Do(FactionsModule.WishQuests);
        game.Do(QuestsModule.DealBoard);
        PlanTheHardest(game);
        PromiseAll(game);
    }

    /// <summary>The whole ladder is paid, and nearly everything there is was met once: each new thing is one among as many as there can be.</summary>
    private static void BecomeFamous(TestGame game) => game.Do(change =>
    {
        foreach (Rung rung in change.Now.Rungs()) change.Put(PrestigeState.Rungs, rung.Key, new(change.Now.Week(), IsWaiting: false));
        foreach (Measure collection in Enum.GetValues<Measure>().Where(collection => collection is not (Measure.PrestigeInUse or Measure.MoraleOrTerror)))
            change.Put(PrestigeState.Collections, collection, new(Collection.Empty.Things.AddRange(Enumerable.Range(1, change.Now.HowManyThereAre(collection) - 1).Select(number => KeyValuePair.Create($"test-{number}", 1)))));
    });

    /// <summary>Every side quest that somebody or something fits has its promise.</summary>
    public static void PromiseAll(TestGame game)
    {
        Seq<Id<Unit>> resting = game.Now.Mercs().Take(OnVacation).ToSeq();
        game.Do(TradeModule.SideQuestsCome);
        foreach (SideQuest quest in game.Now.SideQuests())
            if (game.Now.Choices(quest.Id).FirstOrDefault(choice => choice.Refused is null && choice.Command is not TurnDown && !(choice.Command is Lend lend && resting.Contains(lend.Merc))) is { } way) game.Must(way.Command);
    }

    /// <summary>It is about to leave for this place: a squad of which each fights with another skill, the first of them in front.</summary>
    public static TestGame LeavingFor(Key<Place> place, params Key<Skill>[] fightWith)
    {
        TestGame game = New();
        QuestWish there = QuestWish.None with { Against = game.Now.Def(place).Enemy };
        // Each card takes another place of theirs.
        while (game.Now.Board().All(card => card.Place != place)) game.Do(change => change.AddCard(new(Origin.Outside, 1) { Wish = there }));
        game.Must(new ClearSquad());
        game.Must(new PickQuest(game.Now.Board().First(card => card.Place == place).Id));
        game.Must(new ClearSquad());
        for (int number = 0; number < game.Now.PlannedQuest()!.Size; number++)
        {
            Key<Skill> skill = fightWith[number % fightWith.Length];
            Id<Unit> best = game.Now.Mercs().Where(unit => !game.Now.PlanNow().Has(unit) && game.Now.WhyNotGo(unit) is null && game.Now.WhyAway(unit) is null).MaxBy(unit => game.Now.SkillsOf(unit).GetValueOrDefault(skill)?.Level ?? 0);
            game.Must(new PutInSquad(best, number + 1));
        }
        // By the game's own rules it has fewer hands than this, and its week wouldn't end: nobody else is away, and nobody works.
        game.Do(change =>
        {
            foreach (Id<Unit> unit in change.Now.Here().Where(unit => change.Now.WhyAway(unit) is DutyKind.OnQuest or DutyKind.OnLoan).ToArray()) change.EndDuty(unit);
        });
        foreach (Id<Unit> unit in game.Now.Here().Where(unit => game.Now.SeatOf(unit) is { } seat && game.Now.JobOf(seat)!.IsWork).ToArray()) game.Must(new TakeOffJob(unit));
        game.Must(new SendSquad(game.Now.PlannedQuest()!.Id));
        return game;
    }

    /// <summary>The one in front knows all that is tried on the way, so that the quest is seen to its end.</summary>
    public static TestGame Knowing(TestGame game)
    {
        const int Well = 25;
        Id<Unit> first = game.Now.PlanNow().Squad[0].Unit;
        foreach (CheckRoom check in game.Now.PlannedQuest()!.Rooms.OfType<CheckRoom>()) game.Knows(first, check.Skill.Name, Well);
        return game;
    }

    /// <summary>Everybody who leaves has a battle item, made against what these foes have if there is such a one.</summary>
    public static TestGame Packed(TestGame game)
    {
        Seq<Key<FoeMod>> mods = game.Now.PlannedQuest()!.Mods;
        foreach (Goer goer in game.Now.PlanNow().Squad)
            if (game.Now.OpenBattleItems().OrderByDescending(item => item.Does.OfType<Answers>().Any(answers => mods.Contains(answers.Mod))).Select(item => new Pack(goer.Unit, item.Key))
                .FirstOrDefault(pack => !game.Now.PlanNow().Squad.Any(other => other.Item == pack.Item) && game.Now.Refuse(pack) is null) is { } pack) game.Must(pack);
        // Whoever takes something else along is sent again.
        if (!game.Now.IsSent(game.Now.PlannedQuest()!.Id)) game.Must(new SendSquad(game.Now.PlannedQuest()!.Id));
        return game;
    }

    /// <summary>The hardest quest of the week, with a full squad and as many battle items as there are goods for.</summary>
    public static void PlanTheHardest(TestGame game)
    {
        game.Must(new PickQuest(game.Now.Board()[^1].Id));
        foreach (Id<Unit> unit in game.Now.Mercs().Skip(OnVacation))
            if (game.Now.PlanNow().Squad.Count < game.Now.PlannedQuest()!.Size && game.Now.WhyAway(unit) is null && game.Now.WhyNotGo(unit) is null) game.Must(new PutInSquad(unit, game.Now.PlannedQuest()!.Size));
        foreach (Goer goer in game.Now.PlanNow().Squad)
            if (game.Now.OpenBattleItems().Select(item => new Pack(goer.Unit, item.Key)).FirstOrDefault(pack => game.Now.Refuse(pack) is null) is { } pack) game.Must(pack);
        if (!game.Now.IsSent(game.Now.PlannedQuest()!.Id)) game.Must(new SendSquad(game.Now.PlannedQuest()!.Id));
    }

    private static TestGame Age(TestGame game)
    {
        for (int leaver = 0; leaver < Gone + Retired; leaver++)
        {
            Id<Unit> unit = game.Joins(Standing.Merc);
            if (leaver < Gone) game.Do(change => change.Leave(unit, Departure.Dismissed));
            else game.Do(change => change.SetLeaving(unit, Departure.Retired));
        }
        game.Do(UnitsModule.LeaversGo);
        // What the AI was asked about them came long ago.
        foreach (Request request in game.Now.OpenRequests().Where(request => request.Subject is AfterTheCompany)) game.Must(new DropRequest(request.Id));
        YearsOfNews(game);
        YearsInBrief(game);
        YearsOfPapers(game);
        // Every year ended so.
        game.Do(Clearing.Clear);
        return game;
    }

    /// <summary>The newspaper of every week since the beginning.</summary>
    private static void YearsOfNews(TestGame game) => game.Do(change =>
    {
        Event[] rows = [.. change.Now.Defs<Event>().Where(row => row.Comes == Comes.Random && row.Does.Count > 0)];
        for (int week = 0; week < News; week++)
        {
            Event row = rows[week * 7 % rows.Length];
            Id<NewsStory> id = change.NewId<NewsStory>();
            Line says = Line.Of("events/work-of-everybody", ("by", Share.Percent(6)));
            change.Put(EventState.Told, id, new(id, -week, row.Key, 1) { Did = row.Does.Select(what => new Deed(what, says, Weeks: 1)).ToSeq() });
            change.Put(EventState.LastTold, row.Key, new(-week));
        }
    });

    /// <summary>What else each of them printed: six small news, one of them about somebody who is gone since, three comments and seven engravings.</summary>
    private static void YearsOfPapers(TestGame game)
    {
        News[] rows = [.. game.Now.Defs<News>()];
        Key<Engraving>[] engravings = [.. game.Now.Defs<Engraving>().Select(row => row.Key)];
        Id<Unit>[] gone = [.. game.Now.AllThatIsKept().Where(row => row.Value is Unit { Standing: Standing.Gone }).Select(row => (Id<Unit>)row.Key!)];
        Id<Unit> by = game.Now.Mercs()[0];
        game.Do(change =>
        {
            Dice dice = change.Dice("old papers", 0);
            Key<Moment> moment = change.Now.Defs<Comment>()[0].Moment;
            for (int week = 0; week < News; week++)
                change.Put(RecordState.Papers, -week, new(
                    Enumerable.Range(0, 6).Select(at => new SmallNews(rows[(week * 6 + at) % rows.Length].Key, 1) { A = at == 0 ? gone[week] : null, Comment = at < 2 ? change.Now.Say(dice, by, moment) : null }).ToSeq(),
                    [new(change.Now.StoriesOf(-week)[0].Id, change.Now.Say(dice, by, moment))],
                    Engraved(3), Engraved(4)));

            Seq<Key<Engraving>> Engraved(int many) => Enumerable.Range(0, many).Select(_ => dice.Pick(engravings)).ToSeq();
        });
    }

    /// <summary>Every week with a quest, a few who got better and somebody lent out. What the script did to make the company old is no week's news.</summary>
    private static void YearsInBrief(TestGame game)
    {
        Seq<Id<Unit>> mercs = game.Now.Mercs();
        Quest quest = game.Now.Board()[0];
        game.Do(change =>
        {
            change.Set(RecordState.Heard, new([]));
            for (int week = 0; week < News; week++)
                change.Put(RecordState.Weeks, -week, new()
                {
                    GoldIn = Amount.Of(1_234),
                    GoldOut = Amount.Of(-1_111),
                    Prestige = Amount.Of(900),
                    Morale = Amount.Of(21),
                    Terror = Amount.Of(19),
                    Control = Amount.Of(77),
                    Defiance = Amount.Of(66),
                    Buildings = game.Now.Buildings().Count,
                    Hungry = 0,
                    Levels = mercs.Take(Squad).Select(unit => new LevelReached(unit, new("melee"), HighestSkill)).ToSeq(),
                    LentOut = [new(mercs[0], Amount.Of(99))],
                    Quest = new(quest.Place, game.Now.CalledOf(quest), quest.Difficulty, IsRaid: false, IsWon: true, mercs.Take(Squad).ToSeq(), mercs[0], [mercs[1]], Amount.Of(321), [new HoldingLoot(Holdings.Of(new Key<Good>("wood")), Amount.Of(12), Rarity: null)])
                    {
                        LastFight = quest.Rooms.OfType<FightRoom>().Last().Where,
                    },
                });
        });
    }

    /// <summary>News moves the work of several, and the output of a few buildings.</summary>
    private static void NewsMovesMuch(TestGame game) => game.Do(change =>
    {
        int last = change.Now.Week() + Weeks;
        Bonus more = new(Line.Of("test/from"), new WholeGame()) { Share = Share.Percent(10) };
        foreach (Id<Unit> unit in change.Now.Mercs().Take(Squad)) Move(WorkModule.UnitWork, new OneUnit(unit));
        foreach (BuildingKind building in change.Now.Defs<BuildingKind>().Take(Squad)) Move(WorkModule.OutputTimes, new InBuilding(building.Key));
        Move(NeedsModule.Takes, new ForNeed(change.Now.Defs<Need>()[0].Key));

        void Move(Stat stat, Whom whom) => change.Put(EventState.Running, change.NewId<Running>(), new(stat.Name, more with { Whom = whom }, last));
    });

    /// <summary>A fort put together by a script doesn't earn what carries them all. Nobody has to stop working over that.</summary>
    public sealed class AllHandsModule : Module
    {
        public override void Add(Registry to) => to.Gives((_, stat) => stat.Name == WorkModule.Manpower.Name ? [new Bonus(Line.Of("test/all-hands"), new WholeGame()) { Plus = Amount.Of(Mercs + Thralls).Hundredths }] : []);
    }
}
