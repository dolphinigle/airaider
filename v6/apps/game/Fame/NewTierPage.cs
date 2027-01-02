using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fame;

/// <summary>
/// A new tier (concept-art.md, "A major tier"): the company stands in the gallery, the cloth falls off the new painting of their fort, and all of them cheer; some say
/// something, one after the other. What the tier gives comes with its news.
/// </summary>
internal sealed partial class NewTierPage : Control, IOpenPage
{
    private const float Wide = 1920, High = 1080, PaintingWide = 830, NameTop = 392, FactsTop = 236, FactsHigher = 74, OpenedTop = 214, FactsWide = 420;
    private const double ClothFalls = 1.1, Waits = .7, LongestWait = 2.5, NameComes = .35, FirstSpeaks = .8, Between = .25;
    private readonly KitTools _kit;
    private readonly Action _goesOn;
    private readonly Func<Texture2D?> _painted;
    private readonly Action<Greeting> _hears;
    private readonly Control _sheet = new() { MouseFilter = MouseFilterEnum.Ignore }, _facts = new() { MouseFilter = MouseFilterEnum.Ignore, Modulate = Colors.Transparent };
    private readonly PictureBox _around;
    private readonly FramedPainting _painting;
    private readonly GoldName _name;
    private readonly WordButton _on;
    private readonly CpuParticles2D _petals;
    private readonly Timeline _time = new();
    private readonly NewTier _tier;
    private readonly Task<IReadOnlyList<(Id<Unit> By, Greeting Says)>> _says;
    private Crowd? _crowd;
    private double _waited;
    private bool _isHung, _hasFallen;

    /// <summary>The painting is seen, and the name stands there.</summary>
    internal bool IsUncovered { get; private set; }

    /// <param name="painted">The painting of the fort. None: it isn't dry yet.</param>
    /// <param name="says">Who says what, in this order; it comes from the disk.</param>
    public NewTierPage(KitTools kit, NewTier tier, Func<Texture2D?> painted, Task<IReadOnlyList<(Id<Unit> By, Greeting Says)>> says, Action<Greeting> hears, Action goesOn)
    {
        (_kit, _tier, _painted, _says, _hears, _goesOn) = (kit, tier, painted, says, hears, goesOn);
        _around = new(kit, "prestige/tier-gallery", fills: true) { Modulate = new(.3f, .27f, .27f) };
        Lie(new PictureBox(kit, "prestige/tier-gallery"), new(0, 0, Wide, High));
        Lie(_painting = new(kit), new((Wide - PaintingWide) / 2, 14, PaintingWide, PaintingWide / FramedPainting.Ratio));
        LayFacts();
        _sheet.AddChild(_facts);
        Lie(_name = new(kit.Book.Say(tier.Name), kit.Book.Say(Line.Of("prestige/in-week", ("week", Amount.Of(tier.Week))))) { Modulate = Colors.Transparent }, new(0, NameTop, Wide, 190));
        _on = Onward.Of(kit, Line.Of("prestige/onward"), goesOn);
        _on.Modulate = Colors.Transparent;
        Lie(_on, new(Onward.PlaceIn(new(Wide, High)), Onward.Whole));
        _petals = Petals();
    }

    public override void _Ready()
    {
        AddChild(_around);
        AddChild(_sheet);
        _crowd = new(_kit, _tier.Who, GetViewport().GetStretchTransform().Scale.X);
        _sheet.AddChild(_crowd);
        _sheet.MoveChild(_crowd, _name.GetIndex());
        _sheet.AddChild(_petals);
        _sheet.MoveChild(_on, -1);
        Resized += Place;
        Place();
    }

    public void Show(FortPageView fort, Forecast? coming) { }

    /// <summary>Escape goes on, as the button does.</summary>
    public bool StepBack()
    {
        _goesOn();
        return true;
    }

    public override void _Process(double delta)
    {
        _time.Pass(delta);
        // On a slow PC the cloth may fall before the painting is dry: then it comes into its frame later.
        if (!_isHung && _painted() is { } painted) (_painting.Painted, _isHung) = (painted, true);
        if (_hasFallen) return;
        _waited += delta;
        if (_waited < Waits || !(_isHung && _says.IsCompleted) && _waited < LongestWait) return;
        Fall();
    }

    private void Fall()
    {
        _hasFallen = true;
        double begins = _time.Now;
        PictureBox cloth = _painting.Cloth;
        Vector2 hangs = cloth.Position;
        _kit.Sound("prestige");
        _time.Over(begins, ClothFalls, share =>
        {
            float fallen = share * share;
            (cloth.Position, cloth.Scale, cloth.Rotation) = (hangs + new Vector2(0, 560 * fallen), new(1, 1 - .5f * fallen), .09f * fallen);
            cloth.Modulate = new(1, 1, 1, Math.Min(1, 3 * (1 - share)));
        });
        double named = begins + ClothFalls * .8;
        _time.At(named, () =>
        {
            _crowd!.Cheer();
            _petals.Emitting = true;
        });
        _time.Over(named, NameComes, share =>
        {
            _name.Modulate = new(1, 1, 1, Math.Min(1, share * 2));
            _name.Scale = Vector2.One * (.5f + .5f * Curves.Springs(share));
            _facts.Modulate = _on.Modulate = new(1, 1, 1, share);
            IsUncovered = share >= 1;
        });
        double at = named + FirstSpeaks;
        // What can't be read is the fault of a broken file, and is seen where every fault is.
        foreach ((Id<Unit> by, Greeting says) in _says.IsCompleted ? _says.GetAwaiter().GetResult() : [])
        {
            if (_crowd![by] is { } speaker) at = Speaks(speaker, says, at) + Between;
        }
    }

    /// <returns>When it has been said.</returns>
    private double Speaks(Actor by, Greeting greeting, double at)
    {
        double stays = SpeechBubble.Stays(greeting.Says);
        SpeechBubble? bubble = null;
        _time.At(at, () =>
        {
            _sheet.AddChild(bubble = new(greeting.Says));
            bubble.Stand(by.Above, new Rect2(0, 0, Wide, High).Grow(-20));
            by.IsSpeaking = true;
            _hears(greeting);
        });
        _time.Over(at, stays, share =>
        {
            bubble!.Live(share * stays);
            if (share >= 1) bubble.QueueFree();
        });
        _time.At(at + SpeechBubble.Grows + SpeechBubble.WritesFor(greeting.Says), () => by.IsSpeaking = false);
        return at + stays;
    }

    private void LayFacts()
    {
        const float Left = 256, Right = 1664;
        LayFact(new(Left, FactsTop), "menus-and-layers/quests", Line.Of("prestige/level-of-world"), _tier.Was is { } was ? Level(was) : null, Level(_tier.Level));
        bool opens = _tier.Opens.Count > 0;
        if (_tier.Manpower is var (from, to)) LayFact(new(Right, opens ? FactsHigher : FactsTop), Signs.Numbers + "manpower", Line.Of("prestige/manpower"), Numbers.Rounded(from), Numbers.Rounded(to));
        if (opens) LayOpened(Right, _tier.Manpower is null ? FactsHigher : OpenedTop);

        string Level(int level) => _kit.Book.Say(Line.Of("prestige/level", ("level", Amount.Of(level))));
    }

    /// <summary>What can be built now, each with its name under it (D-1103 point 4825).</summary>
    private void LayOpened(float middle, float top)
    {
        const float Card = 84, Column = 122, HeadHigh = 34, NameHigh = 50;
        Add(new Words(_kit, Line.Of("prestige/new-buildings"), TextSize.Strong, Weight.Heavy) { Ink = Colours.Lit, Align = HorizontalAlignment.Center }, new(middle - FactsWide / 2, top, FactsWide, HeadHigh));
        foreach ((int at, OpenedView one) in _tier.Opens.Index())
        {
            float left = middle + (at - _tier.Opens.Count / 2f) * Column;
            Add(Prize.Opens(_kit, one, new(Card, Card)), new(left + (Column - Card) / 2, top + HeadHigh + 4, Card, Card));
            Add(new Words(_kit, one.Name, TextSize.Small, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, Wraps = true }, new(left + 3, top + HeadHigh + Card + 8, Column - 6, NameHigh));
        }

        void Add(Control part, Rect2 where)
        {
            (part.CustomMinimumSize, part.Position, part.Size) = (Vector2.Zero, where.Position, where.Size);
            _facts.AddChild(part);
        }
    }

    private void LayFact(Vector2 middle, string icon, Line name, string? before, string after)
    {
        Icon sign = new(_kit, icon, name) { CustomMinimumSize = Vector2.Zero, Position = middle - new Vector2(50, 50), Size = new(100, 100), Material = Colours.Edged };
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore, Position = middle + new Vector2(-FactsWide / 2, 56), Size = new(FactsWide, 70) };
        row.AddThemeConstantOverride("separation", 18);
        if (before is not null)
        {
            row.AddChild(new Words(before, TextSize.Title, Weight.Heavy) { Ink = Colours.Gilt });
            row.AddChild(new Pointer());
        }
        row.AddChild(new Words(after, TextSize.Key, Weight.Heavy) { Ink = Colours.OnDark });
        _facts.AddChild(sign);
        _facts.AddChild(row);
    }

    private static CpuParticles2D Petals() => new()
    {
        Emitting = false,
        Amount = 46,
        Lifetime = 6,
        Position = new(Wide / 2, -30),
        EmissionShape = CpuParticles2D.EmissionShapeEnum.Rectangle,
        EmissionRectExtents = new(Wide / 2, 4),
        Direction = new(0, 1),
        Spread = 24,
        Gravity = new(0, 26),
        InitialVelocityMin = 90,
        InitialVelocityMax = 190,
        AngularVelocityMin = -160,
        AngularVelocityMax = 160,
        ScaleAmountMin = 7,
        ScaleAmountMax = 13,
        ColorInitialRamp = new() { Offsets = [0, .5f, 1], Colors = [Colours.Lit, Colours.PrestigeSoon, Colours.OnDark] },
    };

    private void Place()
    {
        (_around.Position, _around.Size) = (Vector2.Zero, Size);
        _sheet.Position = ((Size - new Vector2(Wide, High)) / 2).Round();
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        _sheet.AddChild(part);
    }

    private sealed partial class Pointer : Control
    {
        public Pointer() => (CustomMinimumSize, MouseFilter, SizeFlagsVertical) = (new(30, 46), MouseFilterEnum.Ignore, SizeFlags.ShrinkCenter);
        public override void _Draw() => Drawn.Of("then").Stamp(this, new(Vector2.Zero, Size), Colours.Lit);
    }

    /// <summary>The tier's name, large and golden, over the foot of the frame, and under it the week of the painting (D-1103 point 4806).</summary>
    private sealed partial class GoldName : Control
    {
        private const int Letters = 150, Rim = 26, WeekLetters = 40, WeekRim = 12;
        private readonly string _says, _week;
        private readonly int _size;

        public GoldName(string says, string week)
        {
            (_says, _week, MouseFilter, PivotOffset) = (says, week, MouseFilterEnum.Ignore, new(Wide / 2, 95));
            float wide = Kit.Type.Of(Weight.Heavy).GetStringSize(says, HorizontalAlignment.Left, -1, Letters).X;
            _size = (int)(Letters * Math.Min(1, 1400 / wide));
        }

        public override void _Draw()
        {
            Font font = Kit.Type.Of(Weight.Heavy);
            Vector2 at = new(0, Size.Y * .78f);
            DrawStringOutline(font, at + new Vector2(0, 8), _says, HorizontalAlignment.Center, Size.X, _size, Rim, Colours.Ink.Darkened(.4f));
            DrawStringOutline(font, at, _says, HorizontalAlignment.Center, Size.X, _size, Rim, Colours.Ink);
            DrawString(font, at, _says, HorizontalAlignment.Center, Size.X, _size, Colours.Lit.Lightened(.35f));
            Vector2 under = new(0, Size.Y * .78f + 50);
            DrawStringOutline(font, under, _week, HorizontalAlignment.Center, Size.X, WeekLetters, WeekRim, Colours.Ink);
            DrawString(font, under, _week, HorizontalAlignment.Center, Size.X, WeekLetters, Colours.OnDark);
        }
    }
}
