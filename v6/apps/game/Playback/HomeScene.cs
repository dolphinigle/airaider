using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>They come home to the gate: what each of them learned, what they bring, and what they say (picture loot/quest-end).</summary>
internal sealed partial class HomeScene : GateScene
{
    private const float LearnedDown = 92, CardsDown = 246, Apart = 24, ButtonBeside = 48;
    private const double Counting = .9, EachCard = .18, CardTakes = .35;
    private const int Ticks = 3, MostCards = 6;
    private readonly WordButton _goesOn;

    /// <param name="skillName">What a skill is called.</param>
    /// <param name="over">The player has seen it all.</param>
    public HomeScene(PlayTools tools, Func<Key<Skill>, Line> skillName, Action over) : base(tools)
    {
        HomeView home = tools.Show.Home;
        At = Fades / 2;
        Time.At(At, () => tools.Heard?.At("squad-home"));
        WalkIn();
        Learned(home, skillName);
        Loot(home);
        foreach (Spoken line in home.Says.AsEnumerable()) Say(line);
        Front.AddChild(_goesOn = new(tools.Kit, Line.Of("playback/on"), over, Deed.Main, ButtonSize.Large) { Visible = false });
        _goesOn.Size = _goesOn.CustomMinimumSize;
        _goesOn.Position = new Vector2(BattleStage.Wide, BattleStage.High) - _goesOn.Size - new Vector2(ButtonBeside, ButtonBeside);
        Time.At(At, () =>
        {
            IsShown = true;
            _goesOn.Visible = true;
            _goesOn.GrabFocus(true);
        });
        // It stays until the player goes on, and never ends by itself.
        At = double.PositiveInfinity;
    }

    /// <summary>Everything is there, and the button waits.</summary>
    public bool IsShown { get; private set; }

    private void Learned(HomeView home, Func<Key<Skill>, Line> skillName)
    {
        float first = (BattleStage.Wide - home.Learned.Count * LearnedCard.Whole.X - (home.Learned.Count - 1) * Apart) / 2;
        foreach ((int number, LearnedView learned) in home.Learned.AsEnumerable().Index())
        {
            int place = Tools.PlaceOf(learned.Unit);
            LearnedCard card = new(Tools.Kit, Tools.Show.Squad[place], learned, skillName(learned.Skill)) { Position = new(first + number * (LearnedCard.Whole.X + Apart), LearnedDown), Modulate = Colors.Transparent };
            Front.AddChild(card);
            Time.Over(At, .2, share => card.Modulate = new(1, 1, 1, share));
            Time.Over(At + .2, Counting, share => card.Counts = share);
            for (int tick = 0; tick < Ticks; tick++) Time.At(At + .2 + tick * Counting / Ticks, () => Tools.Heard?.At("xp-counts"));
            Time.At(At + .2 + Counting, () =>
            {
                if (!learned.HasRisen) return;
                Tools.Heard?.At("level-rises");
                Tools.Heard?.Say(Tools.Show.Squad[place].Voice?.Name, "pleased");
                Ours(place).Take("celebrate");
            });
            Time.At(At + .2 + Counting + 1.2, () => Ours(place).Take("idle"));
            // A press goes on to the next of them.
            Time.Step(At, At + .2 + Counting);
            At += .2 + Counting;
        }
        At += .4;
    }

    private void Loot(HomeView home)
    {
        LootView[] all = [.. home.Gold > Amount.Zero ? [new LootView(LootKind.Gold, "gold", Line.Of("playback/gold"), home.Gold, null, null)] : Array.Empty<LootView>(), .. home.Loot];
        if (all.Length == 0) return;
        // The more there is, the smaller it lies, all of it in one row.
        Vector2 size = all.Length <= MostCards ? LootCard.Large : LootCard.Small;
        float apart = Math.Min(Apart, (BattleStage.Wide - 2 * Apart - all.Length * size.X) / Math.Max(1, all.Length - 1)), first = (BattleStage.Wide - all.Length * size.X - (all.Length - 1) * apart) / 2;
        foreach ((int number, LootView loot) in all.Index())
        {
            LootCard card = new(Tools.Kit, loot, size) { Position = new(first + number * (size.X + apart), CardsDown), In = 0 };
            Front.AddChild(card);
            Time.Over(At + number * EachCard, CardTakes, share => card.In = share);
        }
        // Several at once sound like the best of them.
        string best = all.Where(loot => loot.Rarity is not null).OrderByDescending(loot => LootSigns.StarsOf(loot.Rarity!.Value)).Select(loot => $"loot/{loot.Rarity}").FirstOrDefault() ?? "gold-few";
        Time.At(At, () => Tools.Heard?.At(best));
        double shown = At + all.Length * EachCard + CardTakes;
        Time.Step(At, shown + 1);
        At = shown + 1;
    }
}
