using Misfits.Core;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>An enemy's own page (popups.md, point 4132).</summary>
/// <param name="Level">Of its quest.</param>
/// <param name="Place">Where it stands best, 1 the front.</param>
/// <param name="Attack">What it does and what changes that.</param>
/// <param name="Against">What it is weak to and what it resists, and what every enemy of the quest has.</param>
public sealed record EnemyPageView(Key<Enemy> Drawn, Key<EnemyKind> Type, Line TypeName, Line About, Key<Skill> Skill, Line Class, Rank Rank, int Level, int Naming, Amount Hp, Amount Hit, Time Every, Amount ASecond, int Place,
    Seq<FactView> Attack, Seq<FactView> Against);

public static class EnemyPages
{
    /// <summary>Whoever leads the foes of a quest's last fight. None: the quest is gone.</summary>
    public static EnemyPageView? LeaderPage(this Reading reading, Id<Quest> id) => reading.Quest(id) is not { } quest ? null
        : reading.EnemyPage(quest.Rooms.OfType<FightRoom>().Last().Foes.MaxBy(foe => foe.Rank)!, reading.Def(quest.Place).Enemy, quest.Level, quest.Mods);

    /// <param name="mods">On every enemy of the quest.</param>
    public static EnemyPageView EnemyPage(this Reading reading, Foe foe, Key<EnemyKind> type, int level, Seq<Key<FoeMod>> mods)
    {
        EnemyKind kind = reading.Def(type);
        FoeClass fights = reading.Def(foe.Class);
        FightNumbers numbers = reading.The<FightNumbers>();
        List<FactView> against = [];
        if (kind.WeakTo is { } weak) against.Add(Takes(weak, "things/weak-to", numbers.Weak, Feel.Good));
        if (kind.Resists is { } resists) against.Add(Takes(resists, "things/resists", numbers.Resisted, Feel.Bad));
        against.AddRange(foe.Starred.Select(one => Mod(one.Mod, one.Star)));
        against.AddRange(mods.Select(mod => Mod(mod, null)));
        Seq<int> places = fights.Places;
        return new(foe.Drawn ?? throw new ArgumentException("It has no picture.", nameof(foe)), type, reading.NameOf(type), reading.WordOf(type, "line"), fights.Class, reading.NameOf(foe.Class), foe.Rank, level, foe.Naming,
            foe.Hp, foe.Hit, foe.Cooldown, new(Rounding.Divide((Int128)foe.Hit.Hundredths * 1000, foe.Cooldown.Milliseconds)), places.Index().MaxBy(place => place.Item).Index + 1,
            [
                new(null, new Topic.OfMove(foe.Move), null, reading.NameOf(foe.Move), reading.AboutMove(foe.Move), null, Feel.Plain),
                .. foe.Mods.Select(mod => new FactView(null, new Topic.OfChange(mod), null, reading.NameOf(mod), reading.AboutChange(mod).FirstOrDefault(), null, Feel.Plain)),
            ], against.ToSeq());

        FactView Takes(Key<DamageKind> of, string says, Share times, Feel feel) => new(null, new Topic.OfDamage(of), null, Line.Of(says, ("kind", reading.NameOf(of))), null, new FactNumber.Times(times), feel);
        FactView Mod(Key<FoeMod> mod, Star? star) => new(null, new Topic.OfFoeMod(mod), null, reading.NameOf(mod), reading.AboutMod(mod, star), null, Feel.Bad);
    }
}
