using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>The popups of everything about a fight (popups.md, "Fighting").</summary>
internal static class FightTopics
{
    private static readonly Key<BuildingKind> Arsenal = new("arsenal");

    public static TopicView OfDamage(Reading reading, Topic.OfDamage of)
    {
        FightNumbers numbers = reading.The<FightNumbers>();
        Seq<FactView> facts = [.. Types(type => type.WeakTo == of.Kind, "things/weak-to-it", numbers.Weak, Feel.Good), .. Types(type => type.Resists == of.Kind, "things/resists-it", numbers.Resisted, Feel.Bad)];
        return new(of, Line.Of("things/damage-of", ("kind", reading.NameOf(of.Kind))), Line.Of("things/kind-of-damage"), reading.WordOf(of.Kind, "flavor"), null,
            facts.Count > 0 ? facts : [new(FactSign.Damage, null, null, Line.Of("things/nobody-minds"), null, null, Feel.Plain)], [], Who(reading, fighter => fighter.Element == of.Kind));

        IEnumerable<FactView> Types(Func<EnemyKind, bool> which, string says, Share takes, Feel feel) =>
            reading.Defs<EnemyKind>().Where(which).Select(type => new FactView(null, new Topic.OfEnemyType(type.Key), null, reading.NameOf(type.Key), Line.Of(says), new FactNumber.Times(takes), feel));
    }

    public static TopicView OfEnemyType(Reading reading, Topic.OfEnemyType of)
    {
        const int MostClasses = 4;
        EnemyKind type = reading.Def(of.Type);
        FightNumbers numbers = reading.The<FightNumbers>();
        List<FactView> facts = [];
        if (type.WeakTo is { } weak) facts.Add(Takes(weak, "things/weak-to", numbers.Weak, Feel.Good));
        if (type.Resists is { } resists) facts.Add(Takes(resists, "things/resists", numbers.Resisted, Feel.Bad));
        facts.AddRange(type.Classes.OrderByDescending(one => one.Value).ThenBy(one => one.Key).Take(MostClasses)
            .Select(one => new FactView(null, new Topic.OfSkill(reading.Def(one.Key).Class), null, reading.NameOf(one.Key), Line.Of("things/many-fight-so"), null, Feel.Plain)));
        return new(of, reading.NameOf(of.Type), Line.Of("things/enemy-type"), reading.WordOf(of.Type, "line"), null, facts.ToSeq(), [], type.WeakTo is { } kind ? Who(reading, fighter => fighter.Element == kind) : []);

        FactView Takes(Key<DamageKind> kind, string says, Share times, Feel feel) => new(null, new Topic.OfDamage(kind), null, Line.Of(says, ("kind", reading.NameOf(kind))), null, new FactNumber.Times(times), feel);
    }

    public static TopicView OfMove(Reading reading, Topic.OfMove of) => new(of, reading.NameOf(of.Move), Line.Of("things/ability"), reading.WordOf(of.Move, "flavor"), null,
        [new(FactSign.Damage, null, null, reading.AboutMove(of.Move), null, null, Feel.Plain)], [], Who(reading, fighter => fighter.Move == of.Move));

    public static TopicView OfChange(Reading reading, Topic.OfChange of) => new(of, reading.NameOf(of.Mod), Line.Of("things/attack-change"), reading.WordOf(of.Mod, "flavor"), null,
        reading.AboutChange(of.Mod).Select(says => new FactView(FactSign.Damage, null, null, says, null, null, Feel.Plain)).ToSeq(), [], Who(reading, fighter => fighter.Mods.Contains(of.Mod)));

    public static TopicView OfFoeMod(Reading reading, Topic.OfFoeMod of) => new(of, reading.NameOf(of.Mod), Line.Of("things/enemy-change"), reading.WordOf(of.Mod, "flavor"), null,
        [
            new(FactSign.Damage, null, null, reading.AboutMod(of.Mod), null, null, Feel.Bad),
            .. reading.Defs<BattleItem>().Where(item => MadeAgainst(item) == of.Mod).Select(item => new FactView(null, new Topic.OfBattleItem(item.Key), null, reading.NameOf(item.Key), Line.Of("things/beats-it"), null, Feel.Good, !reading.OpenBattleItems().Contains(item))),
        ], [], []);

    public static TopicView OfItem(Reading reading, Topic.OfBattleItem of)
    {
        BattleItem item = reading.Def(of.Item);
        List<FactView> facts = [.. reading.AboutItem(item).Select(says => new FactView(FactSign.Damage, null, null, says, null, null, Feel.Good))];
        if (MadeAgainst(item) is { } mod) facts.Insert(0, new(null, new Topic.OfFoeMod(mod), null, reading.NameOf(mod), Line.Of("things/beaten"), null, Feel.Good));
        facts.AddRange(item.Goods.Select(good => new FactView(null, null, good, reading.NameOf(good), Line.Of("things/made-of"), new FactNumber.Much(reading.Free(Holdings.Of(good))), Feel.Plain)));
        if (item.OnlyFor is { } only) facts.Add(new(null, new Topic.OfSkill(only), null, reading.NameOf(only), Line.Of("things/only-for"), null, Feel.Plain));
        bool isOpen = reading.OpenBattleItems().Contains(item);
        return new(of, reading.NameOf(of.Item), isOpen ? Line.Of("things/battle-item") : Line.Of("things/battle-item-locked", ("building", reading.BuildingName(Arsenal))), reading.WordOf(of.Item, "flavor"), null, facts.ToSeq(), [], []);
    }

    private static Key<FoeMod>? MadeAgainst(BattleItem item) => item.Does.OfType<Answers>().FirstOrDefault()?.Mod;

    /// <summary>Who of ours fights so, the best first. Whoever makes do stands among them by what they do best.</summary>
    private static Seq<HolderView> Who(Reading reading, Func<Fighter, bool> has) => reading.Company().Select(unit => reading.FighterOf(unit)).Where(has)
        .Select(fighter => (Fighter: fighter, Skill: fighter.IsImprovised ? reading.Unit(fighter.Unit).MainSkill : fighter.Class))
        .Select(one => new HolderView(reading.PersonView(one.Fighter.Unit), new FactNumber.Much(reading.WorkingLevel(one.Fighter.Unit, one.Skill).Total)) { FightsWith = one.Skill, MakesDo = one.Fighter.IsImprovised })
        .OrderByDescending(one => ((FactNumber.Much)one.Number!).HowMuch).ThenBy(one => one.MakesDo).ThenBy(one => one.Who.Unit).ToSeq();
}
