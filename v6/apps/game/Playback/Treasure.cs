using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Items;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>
/// The quest's treasure: its chest stands shut behind the last foes from the beginning; when they are gone it opens where it stands, and what is in it flies out
/// piece by piece (D-1103 point 4350; docs/design/sound.md, "The week and its rewards").
/// </summary>
internal sealed partial class Treasure : Node2D
{
    private const float ChestHigh = 520, ChestWide = 430, HeapWide = 760, HeapHigh = HeapWide * 334 / 1472, Middle = 1440, Apart = 24, CardsDown = 365, Back = 14;
    private const double Crouches = .2, Opened = .12, Each = .12;
    private readonly PictureBox _chest;
    private readonly Hoard _shine = new() { Position = new(Middle, BattleStage.Floor - ChestHigh * .5f) };
    private readonly Ornament _coins;
    private readonly int _stars;

    /// <param name="stars">Of the best that is in it.</param>
    public Treasure(KitTools kit, int stars)
    {
        _stars = stars;
        // A little farther back than those who stand before it.
        _chest = new(kit, $"chests/{stars}-1-closed") { Size = new(ChestWide, ChestHigh), Position = new(Middle - ChestWide / 2, BattleStage.Floor - Back - ChestHigh + 18), PivotOffset = new(ChestWide / 2, ChestHigh) };
        // The coins burst out with the lid and lie about it.
        _coins = new(kit, "treasure") { Size = new(HeapWide, HeapHigh), Position = new(Middle - HeapWide / 2, BattleStage.Floor - HeapHigh + 42), Scale = new(.3f, 0), PivotOffset = new(HeapWide / 2, HeapHigh) };
        foreach (CanvasItem part in new CanvasItem[] { _shine, _chest, _coins }) AddChild(part);
    }

    /// <summary>The best of what is in it.</summary>
    public static int StarsOf(TreasureStop stop) => stop.Loot.Select(loot => loot.Rarity).OfType<Key<Rarity>>().Select(LootSigns.StarsOf).DefaultIfEmpty(1).Max();
    public static IEnumerable<string> PicturesOf(TreasureStop stop) => [$"chests/{StarsOf(stop)}-1-closed", $"chests/{StarsOf(stop)}-1-open"];

    /// <summary>It crouches, leaps up, is open, and everything in it is launched into the strip.</summary>
    /// <returns>When the last of it has landed.</returns>
    public double Opens(PlayTools tools, Timeline time, FrontLayer front, TreasureStop stop, double at)
    {
        time.Over(at, Crouches, share => _chest.Scale = new Vector2(1 + .09f * Curves.Lands(share), 1 - .13f * Curves.Lands(share)));
        at += Crouches;
        time.At(at, () =>
        {
            tools.Heard?.At("treasure");
            _chest.Key = $"chests/{_stars}-1-open";
        });
        time.Over(at, .34, share => _chest.Scale = Vector2.One + new Vector2(-.1f, .16f) * MathF.Cos(share * MathF.PI * 1.5f) * (1 - share));
        time.Over(at, .3, share =>
        {
            _shine.Open = Curves.Lands(share);
            float burst = share >= 1 ? 1 : 1 + .25f * MathF.Sin(share * MathF.PI * 1.3f);
            _coins.Scale = new(Mathf.Lerp(.3f, 1, Curves.Lands(share)) * burst, Curves.Lands(share) * burst);
        });
        return Launch(tools, time, front, stop, at + Opened);
    }

    /// <summary>One after the other out of the chest, each to its own place over it, and into the strip.</summary>
    private static double Launch(PlayTools tools, Timeline time, FrontLayer front, TreasureStop stop, double at)
    {
        LootView[] all = [.. stop.Gold > Amount.Zero ? [new LootView(LootKind.Gold, "gold", Line.Of("playback/gold"), stop.Gold, null, null)] : Array.Empty<LootView>(), .. stop.Loot];
        float wide = Math.Min(LootCard.Large.X + Apart, 2 * (BattleStage.Wide - Middle) / all.Length), first = Middle - (all.Length - 1) * wide / 2;
        Vector2 mouth = new(Middle, BattleStage.Floor - ChestHigh * .55f);
        double last = at;
        foreach ((int number, LootView loot) in all.Index())
            last = Launched.Fly(tools, time, front, loot, at + number * Each, mouth, new(first + number * wide, CardsDown), () =>
            {
                if (loot.Kind == LootKind.Gold) tools.Tally.Finds(stop.Gold);
                if (number == all.Length - 1) tools.Tally.Decides(isWon: true);
            });
        return last;
    }
}
