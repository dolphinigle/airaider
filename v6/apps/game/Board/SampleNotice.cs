using Misfits.Calendar;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>The notice on which the board's help shows what each thing means: always the same one, and it has something of everything (D-1103 points 4680, 4691).</summary>
internal static class SampleNotice
{
    private static readonly Key<Place> IceCaves = new("the-ice-caves");
    private static readonly Key<Season> Winter = new("winter");
    private static readonly QuestChance Chance = new(Share.Percent(85), Share.Percent(12), []);

    public static QuestNotice Of(Reading reading)
    {
        Place place = reading.Def(IceCaves);
        EnemyKind enemy = reading.Def(place.Enemy);
        Faction asks = reading.Defs<Faction>().First(one => one.Country == place.Country);
        RoomOnNotice Room(string room) => new($"{place.Picture}-{room}", null);
        StopOnNotice fight = new StopOnNotice.Fight(Rank.Normal, 3), check = new StopOnNotice.Check(new("mining"), null, Holds.Healing), boss = new StopOnNotice.Fight(Rank.Boss, 1);
        return new(default, Origin.Ordinary, reading.NameOf(place.Key), reading.NameOf(place.Key), new("medium"), Skulls: 2, Level: 6, Size: 3, place.Picture, place.Point, default, WeeksLeft: 1,
            new(enemy.Key, reading.NameOf(enemy.Key), Kind(enemy.WeakTo), Kind(enemy.Resists), [new("northern-jarldom-animal-master-boss-a")], Room("r10")),
            [], [fight, check, boss, new StopOnNotice.Treasure()], Amount.Of(320), [new(LootKind.Chest, "chest", Line.Of("playback/chest"), null, new("rare"), null)], [], Room("r1"), [])
        {
            Client = new(asks.Key, reading.NameOf(asks.Country), asks.Cloth),
        };

        Named<Units.DamageKind>? Kind(Key<Units.DamageKind>? kind) => kind is { } key ? new(key, reading.NameOf(key)) : null;
    }

    /// <param name="large">How large it is drawn.</param>
    public static NoticeCard Card(Kit.KitTools kit, Reading reading, QuestNotice notice, float large, float sharpness)
    {
        NoticeCard card = new(kit, _ => { }) { Scale = new(large, large) };
        card.Show(notice, Winter, Chance, isPlanned: false, skill => reading.NameOf(skill), large * sharpness);
        return card;
    }
}
