using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>Somebody or something of four stars and more has the screen alone until the player presses (pictures opening/reveal-3 to 5; D-1103 point 4807).</summary>
internal sealed partial class GrandScene : Control
{
    /// <summary>By then it has come whole, unless somebody has more to say; and how long it takes to come and go.</summary>
    private const double Lasts = 2.5, Fades = .28, Talks = 1;
    private const float Wide = 1920, High = 1080, Centimetres = 175, Tall = 345, SaysWide = 640;
    private static readonly Rect2 Splash = new(98, 62, 708, 944), Card = new(822, 524, 1062, 500), Relic = new(579, 690, 762, 320);
    private static readonly Vector2 Feet = new(1353, 504);
    private static readonly Color Dim = new(.02f, .015f, .03f, .88f);

    private readonly RevealedView _find;
    private readonly Greeting? _greeting;
    private readonly Halo _halo;
    private readonly Actor? _actor;
    private readonly SpeechBubble? _bubble;
    private readonly Words _goesOn;

    public GrandScene(KitTools kit, RevealedView find, Greeting? greeting)
    {
        (_find, _greeting, Size, Visible, MouseFilter) = (find, greeting, new(Wide, High), false, MouseFilterEnum.Ignore);
        Color light = RarityRim.Light(Covers.StarOf(find.Covered));
        AddChild(new ColorRect { Color = Dim, Position = new(-Wide, -High), Size = new(3 * Wide, 3 * High), MouseFilter = MouseFilterEnum.Ignore });
        switch (find)
        {
            case PersonRevealed person:
                AddChild(_halo = new(light, new(220, Tall)) { Position = Feet });
                AddChild(new PictureBox(kit, $"people/{person.Who.Look}/splash", fills: true) { Position = Splash.Position, Size = Splash.Size });
                AddChild(new Rim(light) { Position = Splash.Position, Size = Splash.Size });
                AddChild(new GrandCard(kit, person, Card.Size) { Position = Card.Position });
                AddChild(_actor = new(kit, $"people/{new Figures(kit.Tables).DrawnAs(person.Who.Look.Name)}", person.Who.Unit.Number, Tall / Centimetres, looksLeft: false, sharpness: 1) { Position = Feet });
                if (greeting is null) break;
                AddChild(_bubble = new(greeting.Says, widest: SaysWide) { Visible = false });
                break;
            case RelicRevealed relic:
                const float Side = 540;
                Vector2 stands = new(Wide / 2, Relic.Position.Y - 40);
                AddChild(_halo = new(light, new(Side, Side)) { Position = stands });
                AddChild(new Cutout(kit, $"relics/{relic.Thing}", new(Side, Side), light, Cutout.OnItsFeet) { Position = stands });
                AddChild(new GrandCard(kit, relic, Relic.Size) { Position = Relic.Position });
                break;
            case ChestRevealed chest:
                Vector2 box = Covers.SizeOf(kit, find.Covered, 560), floor = new(Wide / 2, High - 60);
                AddChild(_halo = new(light, box) { Position = floor });
                AddChild(new Cutout(kit, Covers.ChestOf(find.Covered, isOpen: true), box, light, Cutout.OnItsFeet) { Position = floor });
                Lay(ChestCards.Of(kit, chest), High - 60 - box.Y);
                break;
            default: throw new ArgumentOutOfRangeException(nameof(find));
        }
        AddChild(_goesOn = new(kit, Line.Of("kit/click-to-go-on"), TextSize.Plain) { Ink = Colours.Paper, Align = HorizontalAlignment.Center, Position = new(0, High - 40), Size = new(Wide, 32), Modulate = Colors.Transparent });
    }

    /// <summary>It stands as one step of the clock: whoever lets the clock run holds it at the step's end until a press.</summary>
    /// <returns>When it is over.</returns>
    public double Plays(Timeline time, double at, CoverSounds sounds)
    {
        double ends = at + Math.Max(Lasts, _greeting is null || _bubble is null ? 0 : Talks + SpeechBubble.Grows + SpeechBubble.WritesFor(_greeting.Says) + .6);
        time.At(at, () =>
        {
            Visible = true;
            sounds.Rare(_find.Star);
            _actor?.Take(IsCaptive ? "angry" : "celebrate");
        });
        time.Over(at, Fades, share => Modulate = new(1, 1, 1, share));
        _halo.Bursts(time, at);
        if (_bubble is { } bubble && _greeting is { } greeting)
        {
            time.At(at + Talks, () =>
            {
                _actor!.Take("talk");
                _actor.IsSpeaking = true;
                bubble.Stand(_actor.Above + new Vector2(0, -6), new(Splash.End.X + 20, 16, Wide - Splash.End.X - 40, Feet.Y));
                bubble.Visible = true;
                sounds.Says(greeting);
            });
            // It grows, its words come, and then it stays as long as the scene does.
            double written = SpeechBubble.Grows + SpeechBubble.WritesFor(greeting.Says);
            time.Over(at + Talks, written, share => bubble.Live(share * written));
            time.At(at + Talks + written + .3, () => _actor!.IsSpeaking = false);
        }
        time.Over(ends - Fades, Fades, share => _goesOn.Modulate = new(1, 1, 1, share));
        time.Step(at, ends);
        time.Over(ends, Fades, share => Modulate = new(1, 1, 1, 1 - share));
        time.At(ends + Fades + .01, QueueFree);
        return ends + Fades;
    }

    public override void _Process(double delta)
    {
        if (Visible) _actor?.Pass((float)delta);
    }

    private bool IsCaptive => _find is PersonRevealed { Who.Standing: Units.Standing.Captive };

    /// <summary>In one row over the chest, as large as there is room for.</summary>
    private void Lay(Seq<Control> cards, float bottom)
    {
        const float Gap = 30, Edge = 90;
        float scale = Math.Min(1.8f, Math.Min((Wide - 2 * Edge + Gap) / cards.Count - Gap, LootCard.Large.X) / LootCard.Small.X), wide = LootCard.Small.X * scale, all = cards.Count * (wide + Gap) - Gap;
        foreach ((int at, Control card) in cards.Index())
        {
            (card.PivotOffset, card.Scale) = (Vector2.Zero, Vector2.One * scale);
            card.Position = new((Wide - all) / 2 + at * (wide + Gap), bottom - LootCard.Small.Y * scale - 24);
            AddChild(card);
        }
    }

    /// <summary>The edge of the splash in the light of its rarity.</summary>
    private sealed partial class Rim : Control
    {
        private readonly StyleBoxFlat _edge;

        public Rim(Color light)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            _edge = new() { DrawCenter = false, BorderColor = light, AntiAliasing = true, ShadowColor = light with { A = .4f }, ShadowSize = 18 };
            _edge.SetBorderWidthAll(6);
        }

        public override void _Draw() => DrawStyleBox(_edge, new(Vector2.Zero, Size));
    }
}
