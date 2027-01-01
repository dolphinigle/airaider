using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>
/// One place on the floor of the hall: a cover with its stars over it, and then who or what was under it. Everything of it is made at the beginning, so that no picture is missing when the
/// cover flies off.
/// </summary>
internal sealed partial class Stand : Node2D
{
    /// <summary>A person of 175 centimetres, and how high they would be inside a cage.</summary>
    private const float Tall = 520, InACage = 330, Centimetres = 175;
    // In shares of how high a person is there.
    private const float ClothHigh = .85f, ThingHigh = .45f, RingHigh = 1.35f;
    // The same for a relic, of how high it is covered.
    private const float BareRelic = .8f, OnPillar = .56f, Pillar = .42f, RelicTies = 1.35f, VeilHigh = .6f;
    private const double Calm = 1.9, FlashLong = .5;
    private const int FirstWithPieces = 2;

    private readonly KitTools _kit;
    private readonly RevealedView _find;
    private readonly Color _light;
    private readonly float _high;
    private readonly Halo _halo;
    private readonly Node2D _behind = new(), _before = new();
    private readonly Cutout _cover;
    private readonly StarRow _stars;
    private readonly Node2D _under;
    private readonly Actor? _person;
    private readonly Seq<Control> _cards = [];
    private readonly Hoard? _shine;

    public Stand(KitTools kit, RevealedView find, int number)
    {
        (_kit, _find, _light) = (kit, find, RarityRim.Light(Covers.StarOf(find.Covered)));
        _high = Covers.VersionOf(find.Covered) == "caged" ? InACage : Tall;
        Vector2 cover = Covers.SizeOf(kit, find.Covered, _high);
        Covered = cover;
        AddChild(_halo = new(_light, cover));
        AddChild(new Ground { Wide = cover.X });
        AddChild(_behind);
        _cover = new(kit, Covers.PictureOf(find.Covered), cover, _light, Cutout.OnItsFeet);
        switch (find)
        {
            case PersonRevealed person:
                _under = _person = new(kit, $"people/{new Figures(kit.Tables).DrawnAs(person.Who.Look.Name)}", number, Tall / Centimetres, looksLeft: false, sharpness: 1);
                break;
            case RelicRevealed relic:
                bool isOnPillar = find.Covered.Cover.IsSecond;
                float side = cover.Y * (isOnPillar ? OnPillar : BareRelic);
                _under = new Cutout(kit, $"relics/{relic.Thing}", new(side, side), _light, Cutout.OnItsFeet) { Position = new(0, isOnPillar ? -cover.Y * Pillar : 0) };
                break;
            case ChestRevealed chest:
                _shine = new() { Position = new(0, -cover.Y * .5f), Scale = Vector2.One * .5f };
                _behind.AddChild(_shine);
                // The chest stays: only its lid flies open, and what was in it flies out.
                _under = _cover;
                _cards = ChestCards.Of(kit, chest);
                break;
            default: throw new ArgumentOutOfRangeException(nameof(find));
        }
        if (_under != _cover)
        {
            _under.Visible = false;
            AddChild(_under);
        }
        AddChild(_cover);
        AddChild(_before);
        foreach (Control card in _cards)
        {
            card.Visible = false;
            _before.AddChild(card);
        }
        AddChild(_stars = new(find.Covered.Star) { IsCentred = true, Position = new(-170, -cover.Y * Covers.SeenOf(find.Covered) - 58), Size = new(340, 44) });
    }

    public RevealedView Find => _find;
    public Star Star => _find.Covered.Star;
    /// <summary>As large as what covers it.</summary>
    public Vector2 Covered { get; }
    public bool IsOpen { get; private set; }
    /// <summary>Where they speak. None: a thing.</summary>
    public Vector2? Mouth => _person is { } person ? Position + person.Above * Scale : null;

    /// <summary>The pointer is on it.</summary>
    public bool IsPointedAt { set => _halo.Shines = IsOpen ? _halo.Shines : value ? .35f : 0; }

    public override void _Process(double delta)
    {
        if (_person is { Visible: true } person) person.Pass((float)delta);
    }

    /// <summary>It trembles more and more, and the light grows.</summary>
    public void Shakes(Timeline time, double at, double seconds)
    {
        const double Once = .13;
        time.Over(at, seconds, share =>
        {
            float swing = MathF.Sin((float)(share * seconds / Once) * MathF.Tau);
            (_cover.Rotation, _cover.Position) = (Mathf.DegToRad(1) * swing, new(Covered.X * .01f * swing, 0));
            _halo.Shines = .7f * share * share;
        });
    }

    /// <summary>The cover bursts, and who was under it is there.</summary>
    public void Opens(Timeline time, double at, CoverSounds sounds)
    {
        foreach (Action<double> leaves in Pieces(time)) leaves(at);
        _halo.Bursts(time, at);
        time.At(at, () =>
        {
            IsOpen = true;
            (_cover.Rotation, _cover.Position, _stars.Visible, _under.Visible) = (0, Vector2.Zero, false, true);
            if (_under != _cover) _cover.Visible = false;
        });
        switch (_find)
        {
            case PersonRevealed of: Comes(time, at, of, sounds); break;
            case RelicRevealed:
                time.Over(at, Flying.PopLong, share => Flying.Pops(_under, share));
                time.At(at + Flying.PopLong * .5, () => sounds.Lands(isThing: true));
                break;
            case ChestRevealed: Empties(time, at); break;
        }
    }

    /// <summary>To their place over their card, when everything is open.</summary>
    /// <param name="large">How large they are there.</param>
    public void Goes(Timeline time, double at, Vector2 to, float large)
    {
        Vector2 from = Position, was = Scale;
        time.Over(at, .55, share =>
        {
            float way = Curves.Lands(share);
            (Position, Scale) = (from.Lerp(to, way), was.Lerp(Vector2.One * large, way));
        });
        // What came out of a chest lies under it then, each in its own size.
        foreach ((int number, Control card) in _cards.Index())
        {
            // A card grows round its middle, and its place is that of its corner.
            Vector2 over = card.Position, small = card.Scale, place = ChestCards.UnderIt(number, _cards.Count) / large + card.PivotOffset * (1 / large - 1);
            time.Over(at, .55, share => (card.Position, card.Scale) = (over.Lerp(place, Curves.Lands(share)), small.Lerp(Vector2.One / large, Curves.Lands(share))));
        }
    }

    private void Comes(Timeline time, double at, PersonRevealed of, CoverSounds sounds)
    {
        bool hops = Covers.VersionOf(_find.Covered) != "standing";
        float tall = of.Height * Tall / Centimetres;
        time.At(at, () => _person!.Take(of.Who.Standing == Units.Standing.Captive ? "angry" : "celebrate"));
        if (hops) time.Over(at, Flying.HopLong, share => Flying.Hops(_person!, tall, share));
        else time.Over(at, Flying.PopLong, share => Flying.Pops(_person!, share));
        time.Over(at, FlashLong, share => _person!.White = 1 - Curves.Lands(share));
        time.At(at + (hops ? Flying.HopLong * .65 : .1), () => sounds.Lands(isThing: false));
        time.At(at + Calm, () => _person!.Take("idle"));
        time.Over(at, Flying.PopLong, share => _halo.Body = Covered.Lerp(new(tall * .55f, tall), share));
    }

    /// <summary>As the quest's own treasure does (Treasure): it crouches, leaps and is open, and what is in it flies up over it.</summary>
    private void Empties(Timeline time, double at)
    {
        const double Each = .12, Flies = .5;
        time.At(at, () => _cover.Key = Covers.ChestOf(_find.Covered, isOpen: true));
        time.Over(at, .34, share => _cover.Scale = Vector2.One + new Vector2(-.1f, .16f) * MathF.Cos(share * MathF.PI * 1.5f) * (1 - share));
        time.Over(at, .3, share => _shine!.Open = Curves.Lands(share));
        foreach ((int number, Control card) in _cards.Index())
        {
            Vector2 from = new Vector2(0, -Covered.Y * .6f) - card.PivotOffset, to = ChestCards.OverIt(number, _cards.Count) + new Vector2(0, -Covered.Y);
            time.At(at + number * Each, () => card.Visible = true);
            time.Over(at + number * Each, Flies, share => (card.Position, card.Scale) = (from.Lerp(to, Curves.Lands(share)), Vector2.One * Mathf.Lerp(.2f, 1, Curves.Springs(share))));
        }
    }

    /// <summary>What flies off, tumbles away or stays behind: each waits hidden, and leaves when it is told when.</summary>
    private IEnumerable<Action<double>> Pieces(Timeline time)
    {
        Vector2 middle = new(0, -Covered.Y * .5f), top = new(0, -Covered.Y * .62f);
        string version = Covers.VersionOf(_find.Covered);
        float relic = Covered.Y;
        return new[]
        {
            Leaves(version switch { "caged" => "cloth", "tied" => "fly-standing", "wrapped" => "cloth-wrapped", "veiled" => "cloth-veiled", _ => "fly-" + version }, version switch { "wrapped" => relic * ClothHigh, "veiled" => relic * VeilHigh, _ => _high * ClothHigh },
                Cutout.ByItsMiddle, _before, Flying.ClothLong, (piece, share) => Flying.Cloth(piece, top, share)),
            Leaves(version switch { "caged" => "burst", "tied" => "snap", "wrapped" => "ties", _ => null }, version == "wrapped" ? relic * RelicTies : _high * RingHigh,
                Cutout.ByItsMiddle, _before, Flying.RingLong, (piece, share) => Flying.Rings(piece, middle, share)),
            // A planted sword is what its fighter leans on: it stays as a seat does.
            version == "sitting" && !HasSeat ? Leaves("thing-sitting", _high * .75f, Cutout.OnItsFeet, _behind, Flying.SeatLong, Flying.Stays)
                : Leaves(version is "standing" or "sitting" ? "thing-" + version : null, _high * ThingHigh, Cutout.ByItsMiddle, _before, Flying.TumbleLong, (piece, share) => Flying.Tumbles(piece, middle, share)),
            version == "sitting" && HasSeat ? Leaves("seat", _high * Sizes.Seat[Covers.KindOf(_find.Covered)], Cutout.OnItsFeet, _behind, Flying.SeatLong, Flying.Stays) : null,
            version == "veiled" ? Leaves("pillar", relic * Pillar, Cutout.OnItsFeet, _behind, seconds: null, (_, _) => { }) : null,
        }.OfType<Action<double>>();

        // None: this cover has no such piece. Without an end it stays for good.
        Action<double>? Leaves(string? name, float high, Vector2 holds, Node2D into, double? seconds, Action<Cutout, float> moves)
        {
            if (name is null || KeyOf(name) is not { } key) return null;
            float[] size = Sizes.Size[key + ".webp"];
            Cutout piece = new(_kit, "covers/" + key, new(high * size[0] / size[1], high), _light, holds) { Visible = false };
            into.AddChild(piece);
            return at =>
            {
                time.At(at, () => piece.Visible = true);
                if (seconds is not { } lasts) return;
                time.Over(at, lasts, share => moves(piece, share));
                time.At(at + lasts + .01, piece.QueueFree);
            };
        }
    }

    /// <summary>The dark spot under it, so that it stands on the floor.</summary>
    private sealed partial class Ground : Node2D
    {
        private const float Flat = .13f;
        private static readonly GradientTexture2D Soft = new() { Width = 96, Height = 96, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [new(0, 0, 0, .8f), new(0, 0, 0, 0)], Offsets = [.35f, 1] } };

        public required float Wide { get; init; }

        public override void _Draw() => DrawTextureRect(Soft, new(-Wide * .6f, -Wide * .6f * Flat, Wide * 1.2f, Wide * 1.2f * Flat), false);
    }

    private CoverSizes Sizes => _kit.Tables.Read<CoverSizes>("places/covers/set");
    private bool HasSeat => KeyOf("seat") is not null;

    /// <summary>One star has pieces of its own only where there is a hem.</summary>
    private string? KeyOf(string piece)
    {
        string kind = Covers.KindOf(_find.Covered);
        int star = Covers.StarOf(_find.Covered);
        string[] all = piece == "seat" ? [$"open/{kind}-seat"] : [$"open/{kind}-{star}-{piece}", $"open/{kind}-{Math.Max(FirstWithPieces, star)}-{piece}"];
        return all.FirstOrDefault(key => Sizes.Size.ContainsKey(key + ".webp"));
    }
}
