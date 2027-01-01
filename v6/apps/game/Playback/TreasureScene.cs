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
    private const float ChestWide = 560, Middle = 1130, Apart = 24, CardsDown = 330;
    private const int Much = 100;
    private const double Opens = .6, Each = .15, Flies = .45;

    public TreasureScene(PlayTools tools, TreasureStop stop, FightStop? before) : base(tools, tools.PlaceOf(stop.Where), [.. (before?.Foes ?? []).Select(foe => StageFoe.Of(foe.Drawn, foe.Rank))], step: null)
    {
        // They lie where they fell.
        for (int foe = 0; foe < (before?.Foes.Count ?? 0); foe++) Stage[new(Side.Foes, foe)].Take("defeated");
        int stars = stop.Loot.Select(loot => loot.Rarity).OfType<Key<Items.Rarity>>().Select(LootSigns.StarsOf).DefaultIfEmpty(1).Max();
        PictureBox chest = new(tools.Kit, $"chests/{stars}-1-closed") { Size = new(ChestWide, ChestWide), Position = new(Middle - ChestWide / 2, BattleStage.Floor - ChestWide + 44) };
        Front.AddChild(chest);
        At = Fades + .3;
        Time.At(At, () =>
        {
            tools.Heard?.At("treasure");
            chest.Key = $"chests/{stars}-1-open";
            tools.Tally.Finds(stop.Gold);
            tools.Tally.Decides(isWon: true);
        });
        At += Opens;
        Cards(stop, chest);
        Cheer(Places);
        GoDark();
    }

    private void Cards(TreasureStop stop, Control chest)
    {
        LootView[] all = [.. stop.Gold > Amount.Zero ? [new LootView(LootKind.Gold, "gold", Line.Of("playback/gold"), stop.Gold, null, null)] : Array.Empty<LootView>(), .. stop.Loot];
        Vector2 card = LootCard.Small, from = chest.Position + new Vector2(ChestWide / 2, ChestWide * .4f) - card / 2;
        float first = (BattleStage.Wide - all.Length * card.X - (all.Length - 1) * Apart) / 2;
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
            Time.At(leaves + Flies, () => Tools.Heard?.At(loot.Rarity is { } rarity ? $"loot/{rarity}" : loot.HowMuch >= Amount.Of(Much) ? "gold-much" : "gold-few"));
        }
        At += all.Length * Each + Flies;
    }
}
