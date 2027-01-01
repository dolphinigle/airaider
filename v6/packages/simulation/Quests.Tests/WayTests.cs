using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Quests.Tests.Questing;

namespace Misfits.Quests.Tests;

/// <summary>What a quest is made of: its fights, checks and rooms, and what there is to win. Quests.md rules 8 to 20.</summary>
public sealed class WayTests
{
    private readonly TestGame _game = AllOpen();

    [Fact]
    public void AnEasyOneIsACheckAndAFight() =>
        Assert.All(_game.ManyCome(20, Easy), quest => Assert.True(quest.Rooms is [PrizeRoom, FightRoom { IsLast: true, Foes: var foes }, TreasureRoom] && foes.Count(foe => foe.Rank == Rank.Elite) == 1 && quest.Mods.Count == 0));

    [Fact]
    public void AMediumOneEndsWithABoss()
    {
        Quest[] quests = _game.ManyCome(200, Medium);
        Assert.All(quests, quest => Assert.True(quest.Rooms is [FightRoom { IsLast: false }, PrizeRoom, .., FightRoom { IsLast: true } last, TreasureRoom] && last.Foes.Any(foe => foe.Rank == Rank.Boss) && quest.Mods.Count == 0));
        // One check or two, an elite in the first fight or not.
        Assert.InRange(quests.Count(quest => quest.Rooms.Count == 4), 75, 125);
        Assert.InRange(quests.Count(quest => ((FightRoom)quest.Rooms[0]).Foes.Any(foe => foe.Rank == Rank.Elite)), 75, 125);
        Assert.DoesNotContain(quests.SelectMany(quest => quest.Rooms).OfType<HazardRoom>(), room => room.Hazard == Holds.Gate);
    }

    [Fact]
    public void HardOnesHaveModsAndGates()
    {
        Quest[] hard = _game.ManyCome(200, Hard);
        foreach (Quest quest in hard)
        {
            FightRoom[] fights = [.. quest.Rooms.OfType<FightRoom>()];
            CheckRoom[] checks = [.. quest.Rooms.OfType<CheckRoom>()];
            Assert.True(fights.Length is 2 or 3 && checks.Length is 2 or 3);
            Assert.All(fights[..^1], fight => Assert.Contains(fight.Foes, foe => foe.Rank == Rank.Elite));
            Assert.True(quest.Rooms[0] is FightRoom && quest.Rooms[^2] is FightRoom && checks[0] is PrizeRoom);
            // Three fights and two checks: one between each two.
            if (fights.Length == 3) Assert.True(quest.Rooms[1] is CheckRoom && quest.Rooms.Skip(2).SkipWhile(room => room is not FightRoom).Skip(1).First() is CheckRoom);
            Assert.Equal(checks.OfType<HazardRoom>().Count(), checks.OfType<HazardRoom>().Select(room => room.Hazard).Distinct().Count());
            Assert.Equal(FoeModGroup.Counter, _game.Now.Def(Assert.Single(quest.Mods)).Group);
        }
        double hazards = hard.SelectMany(quest => quest.Rooms).OfType<HazardRoom>().Count();
        Assert.InRange(hard.SelectMany(quest => quest.Rooms).OfType<HazardRoom>().Count(room => room.Hazard == Holds.Gate) / hazards, 0.08, 0.22);
        Assert.Equal(12, hard.Select(quest => quest.Mods[0]).Distinct().Count());
        Assert.All(_game.ManyCome(20, Nightmare), quest => Assert.Equal([FoeModGroup.Counter, FoeModGroup.Elite], quest.Mods.Select(mod => _game.Now.Def(mod).Group)));
    }

    [Fact]
    public void EveryRoomOnceAndEachWhereItCanBe()
    {
        foreach (Quest quest in _game.ManyCome(150, Hard).Concat(_game.ManyCome(30, Easy)))
        {
            Place place = _game.Now.Def(quest.Place);
            string[] rooms = [.. quest.Rooms.Select(room => room.Where.OfPlace!)];
            // But for the treasure, which lies where the boss fell.
            Assert.Equal(rooms.Length - 1, rooms.Distinct().Count());
            Assert.Equal(rooms[^1], rooms[^2]);
            Assert.True(place.Rooms.Single(room => room.Key == rooms[^1]).IsForBoss);
            foreach (CheckRoom check in quest.Rooms.OfType<CheckRoom>()) Assert.Contains(check.Where.OfPlace!, CurioOf(place, check).Rooms);
        }
    }

    [Fact]
    public void AllThereIsToWinIsItsBudget()
    {
        TestGame game = Company.With(new WorldOf(10));
        double sum = 0;
        Quest[] quests = game.ManyCome(400, Medium);
        foreach (Quest quest in quests)
        {
            Amount all = quest.GoldOf() + quest.Rooms.SelectMany(room => room switch { PrizeRoom { Prize.Rarity: not null } prize => [prize.Prize], TreasureRoom treasure => treasure.Loot.AsEnumerable(), _ => [] })
                .Aggregate(Amount.Zero, (gold, loot) => gold + game.Now.WorthOf(loot));
            sum += all.Hundredths / (double)quest.Budget.Hundredths;
            Assert.InRange(quest.GoldOf().Hundredths / (double)quest.Budget.Hundredths, 0.59, 1.1);
        }
        // One pull may bring somebody worth more than was left; over many it comes to the same.
        Assert.InRange(sum / quests.Length, 0.95, 1.05);
    }

    [Fact]
    public void ThePrizeIsTheBestThatIsNotTooMuch()
    {
        foreach (Quest quest in _game.ManyCome(400, Hard))
        {
            Loot prize = quest.Rooms.OfType<PrizeRoom>().Single().Prize;
            Seq<Loot> treasure = quest.Rooms.OfType<TreasureRoom>().Single().Loot;
            Amount most = quest.Budget * Share.Percent(40);
            if (prize.Rarity is null) Assert.Equal(Rounding.ToWhole(quest.Budget * Share.Percent(30)), _game.Now.WorthOf(prize));
            else if (!IsMythic(prize)) Assert.True(_game.Now.WorthOf(prize) <= most && treasure.All(one => _game.Now.WorthOf(one) <= _game.Now.WorthOf(prize) || _game.Now.WorthOf(one) > most));
            Assert.DoesNotContain(treasure, loot => IsMythic(loot) && !IsMythic(prize));
        }

        bool IsMythic(Loot loot) => loot.Rarity is { } rarity && rarity.Name.StartsWith("mythic", StringComparison.Ordinal);
    }

    [Fact]
    public void AMythicPieceIsAlwaysThePrize()
    {
        Loot dear = new CoveredLoot(new(FindKind.Relic, Star.Of(5)) { Worth = Amount.Of(100_000) }, new("mythic")), cheap = new ItemLoot(new(new("new-attack")), new("common"));
        Assert.Equal(dear, PrizeAmong(dear, cheap));
        Assert.Equal(cheap, PrizeAmong(dear with { Rarity = new("legendary") }, cheap));

        Loot PrizeAmong(params Loot[] loot)
        {
            Id<Quest> id = default;
            _game.Do(change => id = change.AddCard(new(Origin.Outside, 1) { Difficulty = Nightmare, Loot = loot.ToSeq() }));
            return _game.Now.Quest(id)!.Rooms.OfType<PrizeRoom>().Single().Prize;
        }
    }

    [Fact]
    public void ItsGoldIsSharedAmongTheFights()
    {
        foreach (Quest quest in _game.ManyCome(30, Hard))
        {
            FightRoom[] fights = [.. quest.Rooms.OfType<FightRoom>()];
            Amount last = ((TreasureRoom)quest.Rooms[^1]).Gold;
            Assert.Equal(Amount.Zero, fights[^1].Gold);
            Assert.All(fights[..^1], fight => Assert.InRange(last - fight.Gold, Amount.Zero, Amount.Of(fights.Length - 1)));
        }
    }

    [Fact]
    public void ThePrizeLiesAtACurioThatHoldsIt()
    {
        foreach (Quest quest in _game.ManyCome(150, Medium))
        {
            PrizeRoom room = quest.Rooms.OfType<PrizeRoom>().Single();
            Holds holds = room.Prize switch
            {
                HoldingLoot { What: var what } => what == Holdings.Gold ? Holds.Gold : Holds.Goods,
                ItemLoot => Holds.Item,
                CoveredLoot { Find.Kind: var kind } => Enum.Parse<Holds>(kind.ToString()),
                _ => throw new InvalidOperationException(),
            };
            Curio curio = CurioOf(_game.Now.Def(quest.Place), room);
            Assert.Contains(holds, curio.Holds);
            Assert.Contains(curio.Skills, way => way.Skill == room.Skill);
        }
    }

    [Fact]
    public void WhoIsNotToBeSeenIsNotMet()
    {
        _game.Must(new SetShownPeople([Gender.Woman]));
        int people = 0;
        foreach (Quest quest in _game.ManyCome(150, Hard))
        {
            Place place = _game.Now.Def(quest.Place);
            foreach (CheckRoom room in quest.Rooms.OfType<CheckRoom>())
                if (CurioOf(place, room) is { Voice: { } voice } curio && (room.Curio == curio.Key ? voice.Gender : Other(voice.Gender)) is var gender)
                {
                    people++;
                    // At some places nobody else has the gold.
                    Assert.True(gender == Gender.Woman || curio.Holds.Contains(Holds.Gold) && !place.Curios.Any(one => one.Holds.Contains(Holds.Gold) && (one.Voice is null || one.Voice.Gender == Gender.Woman || one.Other is not null)));
                }
        }
        Assert.True(people > 50);

        static Gender Other(Gender gender) => gender == Gender.Man ? Gender.Woman : Gender.Man;
    }

    /// <summary>The prize and the first hazard may take the rooms the next one needs, and some curios show people who are switched off.</summary>
    [Fact]
    public void AtEveryPlaceThereIsSomethingLeftForEachCheck()
    {
        const int Fights = 3;
        QuestShape hard = _game.Now.Def(new Key<QuestShape>(Hard.Name));
        foreach (Seq<Gender> shown in new Seq<Gender>[] { [Gender.Man], [Gender.Woman], [Gender.Man, Gender.Woman] })
        {
            if (!_game.Now.ShownPeople().SequenceEqual(shown)) _game.Must(new SetShownPeople(shown));
            _game.Do(change =>
            {
                foreach ((int number, Place place) in change.Now.Defs<Place>().Index())
                    for (int time = 0; time < 20; time++)
                    {
                        Dice dice = change.Dice("every place", number * 100 + time);
                        Checks checks = new(change.Now, new(dice, Origin.Outside, Hard, hard, QuestWish.None, 4, 10, 5) { Place = place }, new RoomsOfPlace(place, dice), Fights);
                        HashSet<RoomAt> rooms = [checks.ForPrize(new HoldingLoot(time % 2 == 0 ? Holdings.Gold : Holdings.Of(new Key<Good>("wood")), Amount.Of(10), null)).Where];
                        for (int before = 0; before < hard.Checks.Max() - 1; before++) Assert.True(rooms.Add(checks.Hazard(before).Where));
                    }
            });
        }
    }

    [Fact]
    public void AHazardIsBigButNotBeforeTheBoss()
    {
        foreach (Quest quest in _game.ManyCome(300, Medium))
            foreach ((int at, HazardRoom room) in quest.Rooms.Index().Where(one => one.Item is HazardRoom).Select(one => (one.Index, (HazardRoom)one.Item)))
            {
                (double from, double until) = room.Hazard switch { Holds.Wound => (0, 0), Holds.Strength or Holds.Weakness => (0.07, 0.13), _ => (0.4, 0.6) };
                Assert.InRange(room.Size.Parts / 100_000.0, from, until);
                // What can be won in a fight, its foes have more.
                Assert.Equal(room.Hazard == Holds.Healing ? Share.All + room.Size : Share.All, ((FightRoom)quest.Rooms[0]).FoeHp);
                Assert.Equal(room.Hazard == Holds.Strength ? Share.All + room.Size : Share.All, ((FightRoom)quest.Rooms[^2]).FoeHp);
            }
    }

    [Fact]
    public void AnOddQuestAsksForItsSkill()
    {
        Key<Skill> cooking = new("cooking");
        CheckRoom[] odd = [.. _game.ManyCome(200, Hard, QuestWish.None with { Odd = new(Share.Percent(60), Share.Percent(375)) { Skill = cooking } }).SelectMany(quest => quest.Rooms).OfType<CheckRoom>()];
        Assert.InRange(odd.Count(room => room.Skill == cooking) / (double)odd.Length, 0.7, 0.85);
        CheckRoom[] usual = [.. _game.ManyCome(200, Hard).SelectMany(quest => quest.Rooms).OfType<CheckRoom>()], leaned = [.. _game.ManyCome(200, Hard, QuestWish.None with { Skills = [cooking] }).SelectMany(quest => quest.Rooms).OfType<CheckRoom>()];
        Assert.True(leaned.Count(room => room.Skill == cooking) > 1.3 * usual.Count(room => room.Skill == cooking));
    }

    [Fact]
    public void TheWarRoomsAims()
    {
        TestGame game = AllOpen(ScoutReports, InformantsLetters, CaptainsOrders);
        Key<LootRow> relic = new("relic"), recruit = new("recruit");
        Assert.Equal("quests/cant-look-for-that", game.Refused(new LookFor(new("chest"), IsWanted: true)));
        Assert.Equal("quests/cant-look-yet", _game.Refused(new LookFor(recruit, IsWanted: true)));
        Assert.Equal("quests/cant-shun-yet", _game.Refused(new DoNotLookFor(relic)));
        game.Must(new LookFor(recruit, IsWanted: true));
        game.Must(new LookFor(relic, IsWanted: true));
        game.Must(new DoNotLookFor(relic));
        Assert.Equal((relic, 1), (game.Now.OrdersNow().Unwanted, game.Now.OrdersNow().Wanted.Count));
        Assert.True(Found(FindKind.Recruit, game) > 3 * Found(FindKind.Recruit, AllOpen()));
        Assert.True(3 * Found(FindKind.Relic, game) < Found(FindKind.Relic, AllOpen()));
        game.Must(new LookFor(relic, IsWanted: true));
        Assert.Null(game.Now.OrdersNow().Unwanted);

        int Found(FindKind kind, TestGame where) => where.ManyCome(150, Medium).Sum(quest => quest.Rooms.OfType<PrizeRoom>().Select(room => room.Prize).Concat(((TreasureRoom)quest.Rooms[^1]).Loot).OfType<CoveredLoot>().Count(loot => loot.Find.Kind == kind));
    }

    private static Curio CurioOf(Place place, CheckRoom room) => place.Curios.Single(curio => curio.Key == room.Curio || curio.Other == room.Curio);
}
