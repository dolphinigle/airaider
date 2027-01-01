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
    private const float ChestHigh = 520, ChestWide = 430, Middle = 1150, Apart = 24, CardsDown = 318, Small = .3f;
    private const int Much = 100;
    private const double Opens = .6, Each = .15, Flies = .45, Seen = 1.5, GoesIn = .5;

    public TreasureScene(PlayTools tools, TreasureStop stop, FightStop? before) : base(tools, tools.PlaceOf(stop.Where), [.. (before?.Foes ?? []).Select(foe => StageFoe.Of(foe.Drawn, foe.Rank))], step: null)
    {
        // They lie where they fell.
        for (int foe = 0; foe < (before?.Foes.Count ?? 0); foe++) Stage[new(Side.Foes, foe)].Take("defeated");
        int stars = stop.Loot.Select(loot => loot.Rarity).OfType<Key<Items.Rarity>>().Select(LootSigns.StarsOf).DefaultIfEmpty(1).Max();
        PictureBox chest = new(tools.Kit, $"chests/{stars}-1-closed") { Size = new(ChestWide, ChestHigh), Position = new(Middle - ChestWide / 2, BattleStage.Floor - ChestHigh + 18) };
        Hoard shine = new() { Position = new(Middle, BattleStage.Floor - ChestHigh * .5f) }, coins = new() { IsCoins = true, Position = new(Middle, BattleStage.Floor + 12) };
        foreach (CanvasItem part in new CanvasItem[] { shine, chest, coins }) Front.AddChild(part);
        At = Fades + .3;
        Time.At(At, () =>
        {
            tools.Heard?.At("treasure");
            chest.Key = $"chests/{stars}-1-open";
        });
        Time.Over(At, Opens * 1.4, share => shine.Open = coins.Open = share);
        At += Opens;
        Cards(stop, chest);
        Time.At(At, () =>
        {
            tools.Tally.Finds(stop.Gold);
            tools.Tally.Decides(isWon: true);
        });
        Cheer(Places);
        GoDark();
    }

    private void Cards(TreasureStop stop, Control chest)
    {
        LootView[] all = [.. stop.Gold > Amount.Zero ? [new LootView(LootKind.Gold, "gold", Line.Of("playback/gold"), stop.Gold, null, null)] : Array.Empty<LootView>(), .. stop.Loot];
        Vector2 card = LootCard.Small, from = chest.Position + new Vector2(ChestWide / 2, ChestHigh * .4f) - card / 2;
        float first = Middle - (all.Length * card.X + (all.Length - 1) * Apart) / 2;
        double goesIn = At + all.Length * Each + Flies + Seen;
        foreach ((int number, LootView loot) in all.Index())
        {
            LootCard shown = new(Tools.Kit, loot, card) { Position = from, In = 0 };
            Front.AddChild(shown);
            Vector2 to = new(first + number * (card.X + Apart), CardsDown);
            double leaves = At + number * Each;
            Time.Over(leaves, Flies, share =>
            {
                shown.In = share;
                shown.Position = from.Lerp(to, 1 - MathF.Pow(1 - share, 3)) - new Vector2(0, 90 * MathF.Sin(share * MathF.PI));
            });
            // Everybody has seen it: it goes to what they have won, in the strip below.
            Time.Over(goesIn + number * Each, GoesIn, share =>
            {
                float along = share * share;
                (shown.Position, shown.Scale) = (to.Lerp(SquadStrip.LootAt - card / 2, along), Vector2.One * Mathf.Lerp(1, Small, along));
                if (share >= 1) shown.QueueFree();
            });
            Time.At(leaves + Flies, () => Tools.Heard?.At(loot.Rarity is { } rarity ? $"loot/{rarity}" : loot.HowMuch >= Amount.Of(Much) ? "gold-much" : "gold-few"));
        }
        At = goesIn + (all.Length - 1) * Each + GoesIn;
    }
}
