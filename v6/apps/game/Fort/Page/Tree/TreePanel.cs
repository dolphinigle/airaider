using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Asked;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Fort.Page.Goods;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Tree;

/// <summary>What the panel's parts open.</summary>
/// <param name="Next">Builds it, goes to what has to stand first, or looks inside.</param>
internal sealed record TreePanelWays(Action Next, Action Inside, Action Closes, Action<Key<Good>> ShowsGood);

/// <summary>The picked building of the tree, from top to bottom: how it looks, what it does, who works there, what it gives, and what comes next (point 4446).</summary>
internal sealed partial class TreePanel : SidePanel
{
    private const int FacesInARow = 4, MostFaces = 8, GoodsInARow = 7;
    private const float PictureHigh = 150;
    private readonly KitTools _kit;
    private readonly TreePanelWays _ways;

    /// <param name="first">The name of what has to stand first.</param>
    /// <param name="picture">Its room as it is, or as it is when it is new.</param>
    public TreePanel(KitTools kit, TreeDetailsView view, Line? first, string picture, TreePanelWays ways) : base(kit, picture, Line.Of("kit/close"), ways.Closes, PictureHigh)
    {
        (_kit, _ways) = (kit, ways);
        SignView sign = view.Build.Sign;
        Words name = new(kit, sign.Name, TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill };
        Rows.AddChild(sign.Tier is { } tier ? Row(new TierBanner(tier, 30), name) : name);
        if (view.Rooms > 1) Rows.AddChild(new Words(kit, Line.Of("fort-page/tree/count", ("many", Amount.Of(view.Rooms))), TextSize.Small, Weight.Bold) { Ink = Colours.Faint });
        Rows.AddChild(new Words(kit, view.Build.About, TextSize.Small, Weight.Plain) { Wraps = true });
        if (view.Work is { } work) LayWork(work);
        if (view.Build.Goods.Count + view.Gives.Count > 0) Rows.AddChild(Head(Line.Of("fort-page/tree/gives")));
        if (view.Gives.Count > 0) Rows.AddChild(Row([.. view.Gives.SelectMany(IEnumerable<Control> (gift) => [new Icon(kit, SignOf(gift), null), new Words(kit, NameOf(gift), TextSize.Small, Weight.Bold) { GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill }])]));
        foreach (TierGoods goods in view.Build.Goods) Rows.AddChild(Row(new TierBanner(goods.Tier, 30), GoodsOf(goods)));
        Rows.AddChild(Room());
        LayNext(view, first);
    }

    private void LayWork(WorkThereView work)
    {
        Rows.AddChild(Head(Line.Of("fort-page/tree/who")));
        Line places = work.Works ? Line.Of("fort-page/tree/taken", ("skill", work.Skill.Name), ("taken", Amount.Of(work.Who.Count)), ("places", Amount.Of(work.Places)))
            : Line.Of("fort-page/tree/places", ("skill", work.Skill.Name), ("places", Amount.Of(work.Places)));
        Topic.OfSkill skill = new(work.Skill.Key);
        Rows.AddChild(new FactRow(_kit, new(null, skill, null, work.Job, places, null, Feel.Plain), new(0, 50), () => _kit.Asks(skill)));
        if (!work.Works)
        {
            Line says = work.Who.Count > 0 ? Line.Of("fort-page/tree/best") : Line.Of("fort-page/build/nobody", ("skill", work.Skill.Name));
            Rows.AddChild(new Words(_kit, says, TextSize.Small, Weight.Bold) { GivesWay = true, Ink = work.Who.Count > 0 ? Colours.Faint : Colours.Bad });
        }
        int free = work.Works ? work.Places - work.Who.Count : 0;
        if (work.Who.Count + free == 0) return;
        GridContainer faces = new() { Columns = FacesInARow };
        faces.AddThemeConstantOverride("h_separation", -6);
        faces.AddThemeConstantOverride("v_separation", 4);
        foreach (WorkerThere one in work.Who.Take(MostFaces)) faces.AddChild(new WorkerFace(_kit, one, () => _kit.Meets(one.Who.Unit)));
        for (int place = work.Who.Count; place < Math.Min(MostFaces, work.Places) && work.Works; place++) faces.AddChild(new FreePlace());
        Rows.AddChild(faces);
    }

    /// <summary>At the foot: its price and the button, or what it needs.</summary>
    private void LayNext(TreeDetailsView view, Line? first)
    {
        SignView sign = view.Build.Sign;
        if (sign.Price.Count > 0) Rows.AddChild(Prices.Large(_kit, sign.Price, isOnPaper: true));
        if (view.Build.Buys is { } gold) Rows.AddChild(BuildPanel.BuysToo(_kit, gold, Colours.Ink));
        // It is the list of all buildings: whatever stands can be entered from here, also while one more of it could be built (point 4447).
        WordButton[] ways =
        [
            .. sign.Tier is null ? Array.Empty<WordButton>() : [new(_kit, Line.Of("fort-page/build/inside"), _ways.Inside)],
            .. sign.State switch
            {
                SignState.Built => Array.Empty<WordButton>(),
                SignState.Locked when sign.Opens is not null => Array.Empty<WordButton>(),
                SignState.Locked => [new(_kit, Line.Of("fort-page/build/first", ("building", first!)), _ways.Next, icon: Signs.Of(sign.First[0]))],
                SignState.Short when view.Build.Buys is null => [new(_kit, Line.Of("fort-page/build/not-yet"), _ways.Next, Deed.Main, icon: "buttons/build-here") { WhyNot = [BuildPanel.ShortOf(sign)] }],
                _ => [new(_kit, Line.Of(sign.Tier is null ? "fort-page/build/build" : "fort-page/build/another"), _ways.Next, Deed.Main, icon: "buttons/build-here")],
            },
        ];
        if (sign.Opens is { } opens)
        {
            Rows.AddChild(new Notice(_kit, opens));
            return;
        }
        // As wide as the panel has room, whatever their words: these give way.
        foreach (WordButton one in ways) (one.SizeFlagsHorizontal, one.CustomMinimumSize) = (SizeFlags.ExpandFill, one.CustomMinimumSize with { X = 0 });
        Rows.AddChild(Row(ways));
    }

    private Words Head(Line says) => new(_kit, says, TextSize.Strong, Weight.Heavy) { GivesWay = true };

    private GridContainer GoodsOf(TierGoods tier)
    {
        GridContainer goods = new() { Columns = GoodsInARow };
        goods.AddThemeConstantOverride("h_separation", 4);
        goods.AddThemeConstantOverride("v_separation", 2);
        foreach (Named<Good> good in tier.Goods) goods.AddChild(new SmallGood(_kit, good, () => _ways.ShowsGood(good.Key)));
        return goods;
    }

    private static Line NameOf(Gift gift) => gift switch
    {
        Gift.Morale => Line.Of("fort-page/tree/morale"),
        Gift.Terror => Line.Of("fort-page/tree/terror"),
        Gift.Prestige => Line.Of("fort-page/tree/prestige"),
        Gift.Control => Line.Of("fort-page/tree/control"),
        Gift.Cells => Line.Of("fort-page/tree/cells"),
        Gift.Rooms => Line.Of("fort-page/tree/rooms"),
        _ => throw new ArgumentOutOfRangeException(nameof(gift)),
    };

    private static string SignOf(Gift gift) => gift switch
    {
        Gift.Rooms => Signs.Of(new Key<BuildingKind>("dormitory")),
        Gift.Cells => Signs.Of(new Key<BuildingKind>("prison")),
        _ => Signs.Numbers + gift.ToString().ToLowerInvariant(),
    };

    /// <summary>In the place of the button, and clearly none: at which Prestige it opens (point 4438).</summary>
    private sealed partial class Notice : PanelContainer
    {
        public Notice(KitTools kit, Line says)
        {
            CustomMinimumSize = new(0, 58);
            AddThemeStyleboxOverride("panel", new StyleBoxFlat { BgColor = Colours.Sunk, ContentMarginLeft = 14, ContentMarginRight = 14 });
            AddChild(Row(new Icon(kit, Signs.Numbers + "prestige", null), new Words(kit, says, TextSize.Plain, Weight.Bold) { GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill }));
        }
    }

    /// <summary>A face with the level in the skill of the work, and its stars under it.</summary>
    private sealed partial class WorkerFace : Control
    {
        private const float Stars = 18;

        public WorkerFace(KitTools kit, WorkerThere of, Action opens)
        {
            (CustomMinimumSize, MouseFilter) = (HolderFace.Whole + new Vector2(0, Stars), MouseFilterEnum.Ignore);
            AddChild(new HolderFace(kit, new(of.Who, new FactNumber.Much(Amount.Of(of.Skill?.Own ?? 0))), opens));
            if (of.Skill is { } skill) AddChild(new StarRow(skill.Star) { IsCentred = true, Position = new(6, HolderFace.Whole.Y - 2), Size = new(HolderFace.Whole.X - 12, Stars) });
        }
    }

    private sealed partial class FreePlace : Control
    {
        public FreePlace() => (CustomMinimumSize, MouseFilter) = (new(HolderFace.Whole.X, HolderFace.Whole.Y), MouseFilterEnum.Ignore);

        public override void _Draw() => Framed.Stitched(this, new(6, 0, 84, 84), Colours.Card with { A = .4f }, Colours.Faint);
    }
}
