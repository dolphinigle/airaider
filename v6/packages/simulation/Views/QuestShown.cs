using System.Diagnostics;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>Puts what a week told about its quest in the order in which it is watched.</summary>
public static class QuestShown
{
    /// <summary>None: nobody went on a quest.</summary>
    /// <param name="before">The game as the squad leaves. Whoever was lost since is still there.</param>
    /// <param name="after">The game once the week is over: how somebody's skills stand, and all that was said.</param>
    /// <param name="facts">Of the whole week.</param>
    public static QuestShow? QuestShow(this Reading before, Reading after, Seq<Fact> facts)
    {
        if (facts.OfType<SquadLeft>().FirstOrDefault() is not { } left || facts.OfType<QuestEnded>().FirstOrDefault() is not { } ended) return null;
        Talk talk = after.TalkNow();
        if (talk.Quest != left.Quest.Id) talk = Talk.None;
        Place place = before.Def(left.Quest.Place);
        return new(left.Quest, before.CalledOf(left.Quest), before.NameOf(place.Key), place.Picture, place.Enemy, left.Squad.Select(walker => Goer(before, walker, before.Def(place.Enemy))).ToSeq(),
            [.. talk.Lines.Where(line => line.When is SaidWhen.ToEnvoy or SaidWhen.Shout or SaidWhen.Leaving)],
            new Stops(before, left, ended.Walk, place, talk, facts).All(),
            new(ended.Walk.End!.Value, ended.Gold, ended.Walk.Loot.Select(loot => LootView.Of(before, loot)).ToSeq(), Learned(before, after, left, facts).ToSeq(), talk.SaidAt(SaidWhen.Home)))
        {
            Envoy = left.Quest.Client is { } client ? Envoy(before, client, left.Quest.Telling) : null,
            Kind = place.Kind.Name,
            Route = left.Quest.Rooms.Select(room => QuestBoards.Stop(before, room)).ToSeq(),
            Prizes = left.Quest.Rooms.Index().SelectMany(room => Prizes(before, room.Item).Select(loot => new PrizeView(room.Index, loot))).ToSeq(),
            Mods = left.Quest.Mods.Select(mod => Mod(before, mod)).ToSeq(),
            Conditions = left.Quest.Conditions.Select(on => QuestBoards.Condition(before, left.Quest, on)).ToSeq(),
            Walks = before.Retrace(left, facts),
            Foes = before.NameOf(place.Enemy),
        };
    }

    private static IEnumerable<LootView> Prizes(Reading reading, QuestRoom room) =>
        (room switch { PrizeRoom prize => [prize.Prize], TreasureRoom treasure => treasure.Loot, _ => Seq<Finds.Loot>.Empty }).Select(loot => LootView.Of(reading, loot)).Where(loot => loot.Kind != LootKind.Gold);

    private static EnvoyView? Envoy(Reading reading, Client client, int telling)
    {
        if (reading.Defs<Faction>().FirstOrDefault(one => one.Country == client.Country) is not { } faction) return null;
        Envoy[] all = [.. reading.Defs<Envoy>().Where(one => one.Faction == faction.Key && one.Gender == client.Envoy)];
        return new(all[telling % all.Length].Key.Name, reading.NameOf(faction.Country), faction.Cloth, $"envoy-{faction.Key}-{(client.Envoy == Gender.Man ? "him" : "her")}") { Faction = faction.Key };
    }

    private static GoerView Goer(Reading reading, Walker walker, EnemyKind against)
    {
        Unit unit = reading.Unit(walker.Unit);
        Fighter fighter = reading.FighterOf(walker.Unit, walker.Item);
        return new(unit.Id, unit.Name.Given, unit.Look, unit.Voice, walker.Item, walker.Hp, fighter.MaxHp, AttackHeard.Of(reading, reading.SoundsOf(walker.Unit).Attack))
        {
            Star = reading.StarOf(walker.Unit),
            MoveName = reading.NameOf(fighter.Move),
            Wounds = walker.Wounds.Count,
            Strikes = new(fighter.Element, reading.NameOf(fighter.Element)),
            Match = fighter.Element == against.WeakTo ? Match.Weak : fighter.Element == against.Resists ? Match.Resisted : Match.Usual,
        };
    }

    private static ModView Mod(Reading reading, Key<FoeMod> mod, Star? star = null) => new(mod, reading.NameOf(mod), reading.AboutMod(mod), star);

    private static IEnumerable<LearnedView> Learned(Reading before, Reading after, SquadLeft left, Seq<Fact> facts)
    {
        foreach (Id<Unit> unit in left.Squad.Select(walker => walker.Unit))
        {
            XpGained[] gained = [.. facts.OfType<XpGained>().Where(one => one.Unit == unit && one.From == Teacher.Quest)];
            if (gained.Length == 0 || !after.IsHere(unit)) continue;
            // The one that rose; else the one they are best at.
            (Key<Skill> Skill, OwnSkill Was, OwnSkill Is) one = gained.Select(each => each.Skill).Distinct().Where(skill => before.SkillsOf(unit).ContainsKey(skill) && after.SkillsOf(unit).ContainsKey(skill))
                .Select(skill => (skill, before.SkillsOf(unit)[skill], after.SkillsOf(unit)[skill])).OrderByDescending(each => each.Item3.Level - each.Item2.Level).ThenByDescending(each => each.Item3.Level).First();
            Unlearned why = gained.First(each => each.Skill == one.Skill).Why;
            yield return new(unit, one.Skill, one.Was.Level, one.Is.Level, gained.Aggregate(Amount.Zero, (sum, each) => sum + each.Xp), BarOf(before, one.Was), BarOf(after, one.Is))
            {
                HeldBack = why is Unlearned.Full or Unlearned.AboveCarried
                    ? (after.SpiritsNow(unit).Points, after.NeededFor(after.Unit(unit).Standing, one.Is.Level + (why == Unlearned.Full ? 1 : 0))) : null,
            };
        }
    }

    private static Share BarOf(Reading reading, OwnSkill skill) => (Unrounded.Of(skill.Xp) / Unrounded.Of(reading.XpToRise(skill.Level))).ToShare();

    /// <summary>The stops of one quest, one after the other, each with what was told between its beginning and the next one's.</summary>
    private sealed class Stops(Reading reading, SquadLeft left, Walk walk, Place place, Talk talk, Seq<Fact> facts)
    {
        private readonly HashSet<SkillUsed> _counted = [];
        private Seq<Amount> _hp = left.Squad.Select(walker => walker.Hp).ToSeq();
        private int _used;

        public Seq<StopView> All()
        {
            List<StopView> all = [];
            List<WoundView> wounds = [];
            bool isOnTheWay = false;
            foreach (Fact fact in facts.AsEnumerable())
                switch (fact)
                {
                    case RoomEntered: isOnTheWay = true; break;
                    // Others are hurt at home; only what happens between a room's door and its end belongs here.
                    case Wounded wounded when isOnTheWay: wounds.Add(new(wounded.Unit, Wounds.NameOf(wounded.Wound), wounded.Wound.Star)); break;
                    case FightEnded fight: Add(Fight(fight)); break;
                    case CheckDone check: Add(Check(check)); break;
                    case TreasureFound found: Add(Treasure(found, all.Count)); break;
                }
            return all.ToSeq();

            void Add(StopView stop)
            {
                all.Add(stop with { Wounds = wounds.ToSeq() });
                wounds.Clear();
                (_hp, isOnTheWay) = (stop.HpAfter, false);
            }
        }

        private FightStop Fight(FightEnded fight)
        {
            FightRoom room = (FightRoom)left.Quest.Rooms[fight.Room];
            foreach (SkillUsed used in walk.Used.Skip(_used).Take(left.Squad.Count)) _counted.Add(used);
            _used += left.Squad.Count;
            return new(fight.Room, Where(room), Said(SaidWhen.BeforeRoom, fight.Room), Said(SaidWhen.AfterRoom, fight.Room), _hp, fight.HpAfter, fight.Bout, fight.Record,
                room.Foes.Select(Foe).ToSeq(), fight.Record.IsWon ? room.Gold : Amount.Zero, room.IsLast);
        }

        private FoeView Foe(Foe foe)
        {
            Enemy drawn = reading.Def(foe.Drawn ?? throw new UnreachableException("A foe on a quest has a picture."));
            return new(drawn.Key, foe.Rank, AttackHeard.Of(reading, drawn.Sounds.Attack), drawn.Sounds.Struck, drawn.Sounds.Under, $"{drawn.Sounds.Cry ?? (drawn.Sex == Gender.Woman ? "woman" : "man")}")
            {
                Naming = foe.Naming,
                Move = foe.Move,
                MoveName = reading.NameOf(foe.Move),
                AboutMove = reading.AboutMove(foe.Move),
                Mods = foe.Starred.Select(one => Mod(reading, one.Mod, one.Star)).ToSeq(),
            };
        }

        private CheckStop Check(CheckDone check)
        {
            CheckRoom room = check.Room;
            Tried tried = check.Tried;
            SkillUsed used = new(tried.By, tried.Skill);
            _used++;
            Amount? xp = !_counted.Add(used) ? null : facts.OfType<XpGained>().FirstOrDefault(one => one.Unit == tried.By && one.Skill == tried.Skill && one.From == Teacher.Quest)?.Xp;
            // In the fort there stands nothing of that place.
            Curio? curio = left.Quest.Origin == Origin.AtHome ? null : place.Curios.First(one => one.Key == room.Curio || one.Other == room.Curio);
            CurioSkill how = curio?.Skills.FirstOrDefault(one => one.Skill == room.Skill) ?? new(room.Skill, CurioPose.Work);
            return new(tried.Room, Where(room), Said(SaidWhen.BeforeRoom, tried.Room), Said(SaidWhen.AfterRoom, tried.Room), _hp, tried.HpAfter,
                curio is null ? null : $"{place.Picture}-{room.Curio}", curio is null ? null : new(curio.Is, curio.Sounds, VoiceOf(curio, room.Curio)), how, tried.By, tried.Skill, tried.Chance, tried.IsPassed, xp > Amount.Zero ? xp : null)
            {
                Level = reading.WorkingLevel(tried.By, tried.Skill).Total,
                Against = left.Quest.Level,
                Prize = room is PrizeRoom prize ? LootView.Of(reading, prize.Prize) : null,
                Hazard = (room as HazardRoom)?.Hazard,
            };
        }

        /// <summary>Whoever stands in their place is of the other sex.</summary>
        private static CurioVoice? VoiceOf(Curio curio, string who) => curio.Voice is not { } voice || who == curio.Key ? curio.Voice
            : voice with { Gender = voice.Gender == Gender.Man ? Gender.Woman : Gender.Man };

        private TreasureStop Treasure(TreasureFound found, int number) => new(number, Where(left.Quest.Rooms[number]), [], [], _hp, found.Gold, found.Loot.Select(loot => LootView.Of(reading, loot)).ToSeq());

        private SettingView Where(QuestRoom room)
        {
            if (room.Where.OfFort is { } building) return new(null, Cover.Indoors, [], null) { Building = (building, reading.Standing(building)?.Tier ?? 1) };
            Room there = place.Rooms.First(one => one.Key == room.Where.OfPlace);
            return new($"{place.Picture}-{there.Key}", there.Cover, [.. place.Sounds.Air, .. there.Heard], there.Step);
        }

        private Seq<Spoken> Said(SaidWhen when, int room) => talk.SaidAt(when, room);
    }
}
