using Godot;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Envoys;

/// <summary>
/// The nine factions as cloth pennants on one post at the left of the room: the favour on the seal, the week's change on the tag. Pressed, one unfurls and says
/// its name; a wagon let go over one goes to them.
/// </summary>
internal sealed partial class Pennants : Control
{
    public const float Wide = 128, High = 716;
    internal sealed record Place(float Top, float End, float[] Seal, float[] Tag);

    private readonly Dictionary<Key<Faction>, Pennant> _hung = [];
    private readonly Dictionary<string, Place> _places;
    private readonly KitTools _kit;
    private readonly Action<Key<Faction>?> _opens;
    private readonly Action<Command> _does;
    private Unfurled? _unfurled;

    /// <param name="opens">None: the one that is open is rolled up.</param>
    public Pennants(KitTools kit, Action<Key<Faction>?> opens, Action<Command> does)
    {
        (_kit, _opens, _does, MouseFilter, Size) = (kit, opens, does, MouseFilterEnum.Ignore, new(Wide, High));
        _places = kit.Tables.Read<Dictionary<string, Place>>(FactionArt.Places);
    }

    /// <summary>Where the open one lies, on this control. None is open: nothing.</summary>
    public Rect2 OpenLies => _unfurled is { } open ? new(open.Position, open.Size) : default;

    internal Pennant Of(Key<Faction> faction) => _hung[faction];

    public void Show(EmbassyView view, Key<Faction>? open)
    {
        foreach ((int brush, FactionView faction) in view.Factions.Index())
        {
            if (!_hung.TryGetValue(faction.Key, out Pennant? hung))
            {
                Place place = _places[faction.Key.Name];
                AddChild(hung = _hung[faction.Key] = new(_kit, place, () => _opens(faction.Key)) { Position = new(0, place.Top * High), Size = new(Wide, (place.End - place.Top) * High) });
            }
            hung.Gets = wagon => _does(view.Wagons.Paint(wagon, brush));
            hung.Show(faction);
            hung.Visible = faction.Key != open;
        }
        if (_unfurled?.Faction != open)
        {
            _unfurled?.QueueFree();
            _unfurled = null;
        }
        if (view.Factions.FirstOrDefault(faction => faction.Key == open) is not { } pressed) return;
        if (_unfurled is null)
        {
            Place place = _places[pressed.Key.Name];
            AddChild(_unfurled = new(_kit, pressed.Key, () => _opens(null)) { Position = new(0, place.Top * High) });
        }
        _unfurled.Show(pressed);
    }

    /// <summary>One that hangs.</summary>
    internal sealed partial class Pennant : Pressable
    {
        private const float Sign = 30;
        private readonly Words _favour = new("", TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Least = 11 };
        private readonly ChangeMark _change = new(TextSize.Small) { IsCentred = true };
        private readonly Icon _between;

        public Pennant(KitTools kit, Place place, Action opens) : base(kit, opens)
        {
            PictureBox cloth = new(kit, FactionArt.Hung) { Part = new(0, place.Top, 1, place.End - place.Top) };
            cloth.SetAnchorsPreset(LayoutPreset.FullRect);
            _between = new(kit, FactionArt.Seal(new("orc-horde")), null) { CustomMinimumSize = Vector2.Zero, Position = new(20, (place.End - place.Top) * High - Sign - 16), Size = new(Sign, Sign) };
            foreach (Control part in new Control[] { cloth, _favour, _change, _between }) AddChild(part);
            Lay(_favour, place.Seal, 6);
            Lay(_change, place.Tag, 0);

            // A number of four figures may reach over the edge of its seal.
            void Lay(Control part, float[] at, float over) => (part.Position, part.Size) = (new(at[0] * Wide - over, (at[1] - place.Top) * High), new(at[2] * Wide + 2 * over, at[3] * High));
        }

        /// <summary>A wagon, by its number.</summary>
        public Action<int> Gets { get; set; } = _ => { };

        public void Show(FactionView faction)
        {
            (_favour.Text, _favour.Ink, _change.Change) = (Numbers.Rounded(faction.Favour), faction.Favour < Amount.Zero ? Colours.Bad : Colours.Ink, faction.Change);
            _between.Visible = faction.Between is not null;
            if (faction.Between is { } between) _between.Key = "icons/" + FactionArt.Sign(between.Kind);
            Tip = new(faction.Name, faction.Step)
            {
                Rows = [.. faction.Between is { } runs ? new TipRow[] { new(Line.Of("embassy/between", ("what", runs.Name), ("with", runs.OtherThan(faction.Key).Name))), new(Line.Of("embassy/weeks"), Amount.Of(runs.Weeks)) } : []],
            };
        }

        public override bool _CanDropData(Vector2 atPosition, Variant data) => TileGrid.Carried(data) is not null;

        public override void _DropData(Vector2 atPosition, Variant data)
        {
            if (TileGrid.Carried(data) is not { } wagon) return;
            Kit.Sound("drop");
            Gets(wagon);
        }

        protected override void Changed()
        {
            SelfModulate = Modulate = State == PressState.Under ? new(1.12f, 1.12f, 1.12f) : Colors.White;
            QueueRedraw();
        }

        public override void _Draw() => DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    /// <summary>The one that is open: long, with its name, how far it is to the next step, and the favour.</summary>
    internal sealed partial class Unfurled : Pressable
    {
        private const float Long = 492, Thick = 84, Runs = .42f, Waves = .012f;
        private readonly Control _cloth = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Ignore }, _words = new() { MouseFilter = MouseFilterEnum.Ignore };
        private FactionView? _view;

        public Unfurled(KitTools kit, Key<Faction> faction, Action closes) : base(kit, closes)
        {
            (Faction, Size) = (faction, new(Long, Thick));
            _cloth.AddChild(new PictureBox(kit, FactionArt.Open(faction)) { Size = Size });
            _cloth.Size = new(0, Thick);
            _words.Modulate = Colors.Transparent;
            _words.Size = Size;
            AddChild(_cloth);
            AddChild(_words);
        }

        public Key<Faction> Faction { get; }

        /// <summary>The cloth runs out from the post, swings a little and settles; then its words come.</summary>
        public override void _Ready()
        {
            Tween runs = CreateTween();
            runs.TweenProperty(_cloth, "size:x", Long, Runs).SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.Out);
            runs.Parallel().TweenMethod(Callable.From((float share) => _cloth.Rotation = MathF.Sin(share * MathF.Tau) * (1 - share) * Waves), 0f, 1f, Runs * 1.6f);
            runs.Parallel().TweenProperty(_words, "modulate:a", 1f, .25).SetDelay(Runs * .6f);
        }

        public void Show(FactionView faction)
        {
            if (_view == faction) return;
            _view = faction;
            foreach (Node old in _words.GetChildren()) old.QueueFree();
            Color ink = new(faction.Edge);
            Put(new Words(Kit, faction.Name, TextSize.Plain, Weight.Heavy) { Ink = ink, GivesWay = true, Least = 15 }, new(112, 8, 212, 32));
            Put(new Towards(faction, ink), new(112, 46, 156, 16));
            if (faction.Next is { } next) Put(new Words(Numbers.Rounded(next), TextSize.Small, Weight.Bold) { Ink = ink }, new(276, 42, 56, 24));
            Words favour = new(Numbers.Rounded(faction.Favour), TextSize.Heading, Weight.Heavy) { Ink = ink, Align = HorizontalAlignment.Right, GivesWay = true };
            Put(favour, new(324, 8, 68, 56));
            Put(new Tag(faction.Change), new(396, 20, 66, 32));
        }

        private void Put(Control part, Rect2 where)
        {
            _words.AddChild(part);
            (part.Position, part.Size) = (where.Position, where.Size);
        }
    }

    /// <summary>How far it is from nothing to the next step.</summary>
    private sealed partial class Towards(FactionView faction, Color ink) : Control
    {
        public override void _Draw()
        {
            float full = faction.Next is not { } next ? 1 : next <= Amount.Zero ? 0 : Math.Clamp((float)faction.Favour.Hundredths / next.Hundredths, 0, 1);
            DrawRect(new(Vector2.Zero, Size), ink with { A = .28f });
            DrawRect(new(0, 0, Size.X * full, Size.Y), ink);
            DrawRect(new(Vector2.Zero, Size), ink, false, 2);
        }
    }

    /// <summary>The week's change on a slip of paper, so that green and red are read on every cloth.</summary>
    private sealed partial class Tag : Control
    {
        private readonly ChangeMark _by = new(TextSize.Plain) { IsCentred = true };

        public Tag(Amount change)
        {
            _by.Change = change;
            AddChild(_by);
            Resized += () => _by.Size = Size;
        }

        public override void _Ready() => _by.Size = Size;
        public override void _Draw() { if (Numbers.Rounded(_by.Change) != "0") Framed.Card(this, new(Vector2.Zero, Size), Colours.Card, Colours.Ink); }
    }
}
