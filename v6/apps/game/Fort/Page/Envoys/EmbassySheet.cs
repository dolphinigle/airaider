using Godot;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Envoys;

/// <summary>
/// The Embassy's sheet: its tiles are wagons of gifts, each with the seal of the faction it goes to. The faction that is open is the brush: a wagon pressed goes to
/// them. Below the wagons stands what is known of that faction; while none is open, what is on its way from all, and who is at war.
/// </summary>
internal sealed partial class EmbassySheet : PaintedSheet
{
    private const float Flat = .7f, WaysHigh = 88, FewWays = 3 * WaysHigh;
    private readonly FactionPart _faction;
    private readonly Control _ways = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Action<Key<Faction>?> _opens;
    private EmbassyView? _shown;

    /// <param name="opens">Another faction is open now, or none.</param>
    public EmbassySheet(KitTools kit, Playing playing, Action<Key<Faction>?> opens) : base(kit, playing, (does, takes) => new(kit, does, takes)
    {
        ShadesOthers = true,
        CanBeCarried = true,
        OfEmpty = Line.Of("embassy/empty-wagon"),
        OneMore = Line.Of("embassy/one-more-wagon"),
    })
    {
        _opens = opens;
        AddChild(_faction = new(kit, Does));
        AddChild(_ways);
    }

    public Key<Faction>? Open => Brush is { } brush ? _shown?.Factions[brush].Key : null;

    protected override GridView TilesOf(InsideView view) => view.Embassy!.Wagons;
    protected override TilesPlan PlanOf(InsideView view) => TilesPlan.OfWagons(PlacesOf(view.Embassy!.Wagons), view.Toggles is not null, Size, Brush is null ? FewWays : FactionPart.High, Brush is null ? 1 : Flat);
    protected override Seq<TileFace> FacesOf(InsideView view) => view.Embassy!.Factions.Select(faction => new TileFace(FactionArt.Wagon(faction.Key), FactionArt.Seal(faction.Key), faction.Name)).ToSeq();

    public override void Show(InsideView view)
    {
        _shown = view.Embassy;
        base.Show(view);
    }

    internal override void Take(int? brush)
    {
        base.Take(brush);
        _opens(Open);
    }

    /// <summary>The same by its name; none rolls up the one that is open.</summary>
    public void Take(Key<Faction>? faction)
    {
        if (faction == Open) return;
        Take(faction is null ? null : _shown!.Factions.Index().First(one => one.Item.Key == faction).Index);
    }

    protected override void LayBelow(InsideView view) => Kit.Turns.Take(this, () =>
    {
        (_faction.Visible, _ways.Visible) = (Brush is not null, Brush is null);
        Lie(_faction, Plan!.Below);
        Lie(_ways, Plan.Below);
        if (Brush is { } brush) _faction.Show(view.Embassy!.Factions[brush]);
        else LayWays(view);
    });

    private void LayWays(InsideView view)
    {
        foreach (Node old in _ways.GetChildren()) old.QueueFree();
        EmbassyView embassy = view.Embassy!;
        Way[] all =
        [
            .. embassy.Between.Select(between => new Way(Kit, between.One, FactionArt.Sign(between.Kind), between.Name, between.Weeks, between.Other, () => Take(between.One.Key))),
            .. embassy.OnTheWay.Select(way => new Way(Kit, way.From, FactionArt.Sign(way.Brings), Line.Of(way.Brings == StepBrings.Gift ? "embassy/next-gift" : "embassy/next-somebody"), way.Weeks, null, () => Take(way.From.Key))),
        ];
        // Before anything is on its way it says what all this is there for.
        if (all.Length == 0) Put(new Words(Kit, view.About, TextSize.Strong) { Wraps = true }, new(0, 12, _ways.Size.X, WaysHigh * 2));
        const float Gap = 22;
        float wide = (_ways.Size.X - Gap) / 2;
        int fit = 2 * (int)(_ways.Size.Y / WaysHigh);
        foreach ((int at, Way way) in all.Index())
            if (at < fit) Put(way, new(at % 2 * (wide + Gap), at / 2 * WaysHigh, wide, WaysHigh));
            else way.QueueFree();

        void Put(Control part, Rect2 where)
        {
            _ways.AddChild(part);
            Lie(part, where);
        }
    }

    /// <summary>A war or a pact, or what a faction sends next. Pressed, that faction opens.</summary>
    private sealed partial class Way : Pressable
    {
        private readonly HBoxContainer _row = new() { MouseFilter = MouseFilterEnum.Ignore };

        public Way(KitTools kit, Named<Faction> from, string sign, Line name, int weeks, Named<Faction>? other, Action opens) : base(kit, opens)
        {
            const float Seal = 68;
            _row.AddThemeConstantOverride("separation", 8);
            _row.AddChild(new Icon(kit, FactionArt.Seal(from.Key), from.Name) { CustomMinimumSize = new(Seal, Seal) });
            _row.AddChild(new Icon(kit, sign, name) { CustomMinimumSize = new(other is null ? 60 : 48, other is null ? 60 : 48) });
            if (other is not null) _row.AddChild(new Icon(kit, FactionArt.Seal(other.Key), other.Name) { CustomMinimumSize = new(Seal, Seal) });
            _row.AddChild(new Control { SizeFlagsHorizontal = SizeFlags.ExpandFill, MouseFilter = MouseFilterEnum.Ignore });
            _row.AddChild(new Icon(kit, "time/weeks-left", Line.Of("embassy/weeks")) { CustomMinimumSize = new(36, 36) });
            _row.AddChild(new Words($"{weeks}", TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Right, CustomMinimumSize = new(44, 0) });
            AddChild(_row);
            Resized += () => (_row.Position, _row.Size) = (new(6, 0), new(Size.X - 12, Size.Y));
        }

        public override void _Draw()
        {
            if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colours.PickedCard with { A = .6f });
            DrawRect(new(0, Size.Y - 2, Size.X, 2), Colours.Faint with { A = .5f });
            DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
        }
    }
}
