using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>They come home to the gate: what each of them learned, what they bring, and what they say (picture loot/quest-end; where it lies: <see cref="HomeLayout"/>).</summary>
internal sealed partial class HomeScene : GateScene
{
    private const float FarLeft = .2f, FarRight = .74f;
    private const double Counting = .9, CardTakes = .3, EachCard = .07, LootAfter = .35, Celebrates = 1.2;
    private const int Ticks = 4;
    private readonly WordButton _goesOn;
    private Vector2 _prizes;

    /// <param name="skillName">What a skill is called.</param>
    /// <param name="over">The player has seen it all.</param>
    public HomeScene(PlayTools tools, Func<Key<Skill>, Line> skillName, Action over) : base(tools, EvenlyApart(tools.Squad.Count))
    {
        HomeView home = tools.Show.Home;
        Front.AddChild(new Shelf());
        _goesOn = new(tools.Kit, Line.Of("playback/on"), over, Deed.Main, ButtonSize.Large) { Visible = false };
        _goesOn.Size = _goesOn.CustomMinimumSize;
        _goesOn.Position = HomeLayout.Button(_goesOn.Size).Position;
        At = Fades / 3;
        Time.At(At, () => tools.Heard?.At("squad-home"));
        WalkIn();
        // The last of them turns to the others.
        if (tools.Squad.Count > 1) Time.At(StopsAt(Ours(tools.Squad.Count - 1)), () => Ours(tools.Squad.Count - 1).LooksLeft = true);
        // What they bring comes while it is counted what they learned.
        (double learned, double brought) = (Learned(home, skillName), Loot(home));
        double shown = Math.Max(learned, brought);
        Time.Step(At, shown);
        At = shown;
        foreach (Spoken line in home.Says.AsEnumerable()) Say(line, then: Afterwards.ItRemains);
        Front.AddChild(_goesOn);
        Time.At(At, () =>
        {
            IsShown = true;
            _goesOn.Visible = true;
            _goesOn.GrabFocus(true);
        });
        // It stays until the player goes on, and never ends by itself.
        At = double.PositiveInfinity;
    }

    protected override BubbleSize Bubbles => BubbleSize.Small;
    protected override Rect2 RoomFor(Actor who) => HomeLayout.Said(LearnedCard.Whole, _prizes.Y);

    /// <summary>In the squad's order from left to right, over the whole width.</summary>
    private static IEnumerable<float> EvenlyApart(int squad) => Enumerable.Range(0, squad).Select(place => squad == 1 ? .5f : Mathf.Lerp(FarLeft, FarRight, (float)place / (squad - 1)));

    /// <summary>Everything is there, and the button waits.</summary>
    public bool IsShown { get; private set; }

    /// <summary>All of it counts at once.</summary>
    /// <returns>When it has.</returns>
    private double Learned(HomeView home, Func<Key<Skill>, Line> skillName)
    {
        if (home.Learned.Count == 0) return At;
        double counts = At + .2, risen = counts + Counting;
        foreach ((int number, LearnedView learned) in home.Learned.AsEnumerable().Index())
        {
            int place = Tools.PlaceOf(learned.Unit);
            Vector2 lies = HomeLayout.Learned(number, home.Learned.Count, LearnedCard.Whole).Position;
            LearnedCard card = new(Tools.Kit, Tools.Show.Squad[place], learned, skillName(learned.Skill)) { Position = lies, Modulate = Colors.Transparent };
            Front.AddChild(card);
            Time.Over(At + number * EachCard, CardTakes, share => (card.Position, card.Modulate) = (lies - new Vector2(0, 60 * (1 - Curves.Springs(share))), new(1, 1, 1, Math.Min(1, share * 3))));
            Time.Over(counts, Counting, share => card.Counts = Curves.Counts(share));
            if (learned.HasRisen) Rises(place, Math.Max(risen, StopsAt(Ours(place))), home);
        }
        for (int tick = 0; tick < Ticks; tick++) Time.At(counts + tick * Counting / Ticks / 2, () => Tools.Heard?.At("xp-counts"));
        if (home.Learned.Any(learned => learned.HasRisen)) Time.At(risen, () => Tools.Heard?.At("level-rises"));
        return risen + .15;
    }

    private void Rises(int place, double at, HomeView home)
    {
        Time.At(at, () =>
        {
            Tools.Heard?.Say(Tools.Show.Squad[place].Voice?.Name, "pleased");
            Ours(place).Take("celebrate");
        });
        // Whoever has something to say about it takes the face that goes with that.
        if (!home.Says.Any(line => Tools.PlaceOf(line.Remark.By) == place)) Time.At(at + Celebrates, () => Ours(place).Take("idle"));
    }

    /// <returns>When all of it lies there.</returns>
    private double Loot(HomeView home)
    {
        LootView[] all = [.. home.Gold > Amount.Zero ? [new LootView(LootKind.Gold, "gold", Line.Of("playback/gold"), home.Gold, null, null)] : Array.Empty<LootView>(), .. home.Loot];
        if (all.Length == 0) return At;
        double begins = At + LootAfter;
        _prizes = HomeLayout.PrizeSize(all.Length, _goesOn.Size.X);
        foreach ((int number, LootView loot) in all.Index())
        {
            LootCard card = new(Tools.Kit, loot, _prizes) { Position = HomeLayout.Prize(number, all.Length, _prizes, _goesOn.Size.X).Position, In = 0 };
            Front.AddChild(card);
            Time.Over(begins + number * EachCard, CardTakes, share => card.In = share);
        }
        // Several at once sound like the best of them.
        string best = all.Where(loot => loot.Rarity is not null).OrderByDescending(loot => LootSigns.StarsOf(loot.Rarity!.Value)).Select(loot => $"loot/{loot.Rarity}").FirstOrDefault() ?? "gold-few";
        Time.At(begins, () => Tools.Heard?.At(best));
        return begins + (all.Length - 1) * EachCard + CardTakes + .15;
    }

    /// <summary>The ground the prizes lie on.</summary>
    private sealed partial class Shelf : Control
    {
        public Shelf() => (Position, Size, MouseFilter) = (HomeLayout.Shelf.Position, HomeLayout.Shelf.Size, MouseFilterEnum.Ignore);

        public override void _Draw() => SquadStrip.DrawGround(this);
    }
}
