using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Side = Misfits.Fight.Side;

namespace Misfits.Game.Playback;

/// <summary>Behind the last foe stands the quest's treasure: it opens, and what is in it flies out piece by piece (docs/design/sound.md, "The week and its rewards").</summary>
internal sealed partial class TreasureScene : Scene
{
    private const float ChestHigh = 520, ChestWide = 430, HeapWide = 760, Middle = 1150, Apart = 24, CardsDown = 365;
    private const double Crouches = .28, Opens = .16, Each = .16;

    public TreasureScene(PlayTools tools, TreasureStop stop, FightStop? before) : base(tools, tools.PlaceOf(stop.Where), [.. (before?.Foes ?? []).Select(foe => StageFoe.Of(foe.Drawn, foe.Rank))], step: null, goesOn: before is not null)
    {
        // They lie where they fell.
        for (int foe = 0; foe < (before?.Foes.Count ?? 0); foe++) Stage[new(Side.Foes, foe)].Take("defeated");
        int stars = stop.Loot.Select(loot => loot.Rarity).OfType<Key<Items.Rarity>>().Select(LootSigns.StarsOf).DefaultIfEmpty(1).Max();
        PictureBox chest = new(tools.Kit, $"chests/{stars}-1-closed") { Size = new(ChestWide, ChestHigh), Position = new(Middle - ChestWide / 2, BattleStage.Floor - ChestHigh + 18) };
        Hoard shine = new() { Position = new(Middle, BattleStage.Floor - ChestHigh * .5f) };
        // The coins burst out with the lid and lie about it.
        Ornament coins = new(tools.Kit, "treasure") { Size = new(HeapWide, HeapWide * 334 / 1472), Position = new(Middle - HeapWide / 2, BattleStage.Floor - HeapWide * 334 / 1472 + 42), Scale = new(.3f, 0), PivotOffset = new(HeapWide / 2, HeapWide * 334 / 1472) };
        foreach (CanvasItem part in new CanvasItem[] { shine, chest, coins }) Front.AddChild(part);
        chest.PivotOffset = new(ChestWide / 2, ChestHigh);
        At = Fades + .2;
        // It crouches, leaps up, and is open.
        Time.Over(At, Crouches, share => chest.Scale = new Vector2(1 + .09f * share, 1 - .13f * share));
        At += Crouches;
        Time.At(At, () =>
        {
            tools.Heard?.At("treasure");
            chest.Key = $"chests/{stars}-1-open";
        });
        Time.Over(At, .34, share => chest.Scale = Vector2.One + new Vector2(-.1f, .16f) * MathF.Cos(share * MathF.PI * 1.5f) * (1 - share));
        Time.Over(At, .3, share =>
        {
            shine.Open = share;
            float burst = share >= 1 ? 1 : 1 + .25f * MathF.Sin(share * MathF.PI * 1.3f);
            coins.Scale = new(Mathf.Lerp(.3f, 1, share) * burst, share * burst);
        });
        At += Opens;
        Launch(stop);
        Cheer(Places);
        GoDark();
    }

    /// <summary>One after the other out of the chest, each to its own place over it, and into the strip.</summary>
    private void Launch(TreasureStop stop)
    {
        LootView[] all = [.. stop.Gold > Amount.Zero ? [new LootView(LootKind.Gold, "gold", Line.Of("playback/gold"), stop.Gold, null, null)] : Array.Empty<LootView>(), .. stop.Loot];
        float wide = Math.Min(LootCard.Large.X + Apart, 2 * (BattleStage.Wide - Middle) / all.Length), first = Middle - (all.Length - 1) * wide / 2;
        Vector2 mouth = new(Middle, BattleStage.Floor - ChestHigh * .55f);
        double last = At;
        foreach ((int number, LootView loot) in all.Index())
            last = Launched.Fly(Tools, Time, Front, loot, At + number * Each, mouth, new(first + number * wide, CardsDown), () =>
            {
                if (loot.Kind == LootKind.Gold) Tools.Tally.Finds(stop.Gold);
                if (number == all.Length - 1) Tools.Tally.Decides(isWon: true);
            });
        At = last + .25;
    }
}
