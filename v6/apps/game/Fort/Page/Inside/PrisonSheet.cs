using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The Prison: every thrall in their cell, and under them the captives in the pens with how far they obey. A captive pressed opens their list.</summary>
internal sealed partial class PrisonSheet : InsideSheet
{
    private const float PenHigh = 124, PensHead = 54, Foot = 56, Gap = 10;
    private const int PenRows = 2;
    private readonly KitTools _kit;
    private readonly Action<Goes> _goes;
    private InsideView? _view;
    private (BedsView?, CaptivesView?) _laid;
    private int _firstCell, _firstPen;

    public PrisonSheet(KitTools kit, Action<Goes> goes)
    {
        (_kit, _goes, MouseFilter) = (kit, goes, MouseFilterEnum.Ignore);
        Resized += Again;
    }

    public override void Show(InsideView view)
    {
        _view = view;
        if (Size.X <= 0 || _laid == (view.Beds, view.Pens) || view is not { Beds: { } beds, Pens: { } pens }) return;
        _laid = (beds, pens);
        foreach (Node old in GetChildren()) old.QueueFree();

        Seq<ObeyingView> captives = pens.Captives;
        int places = Math.Max(captives.Count, pens.Pens);
        Vector2 each = new(LodgerCard.Wide, PenHigh);
        float rows = PenRows * (PenHigh + Gap);
        bool isPaged = Paged.Holds(new(Size.X, rows), each) < places;
        float pensHigh = PensHead + rows + (isPaged ? Foot : 0), top = Size.Y - pensHigh;
        Lodgers.Lay(_kit, this, beds, new(0, 0, Size.X, top - Gap), _firstCell, first => { _firstCell = first; Again(); });
        Lodgers.HeadOf(_kit, this, Signs.Numbers + "captives-held", Line.Of("fort-page/inside/pens"), captives.Count, pens.Pens, new(0, top));
        Paged.Lay(_kit, this, places, each, new(0, top + PensHead, Size.X, pensHigh - PensHead), _firstPen, first => { _firstPen = first; Again(); },
            at => at < captives.Count ? new PenCard(_kit, captives[at], () => _goes(Goes.Captives)) : new FreePlace(_kit, Signs.Numbers + "captives-held"));
    }

    private void Again()
    {
        _laid = default;
        if (_view is { } view) Show(view);
    }
}

/// <summary>A captive in their pen: face, stars, name, and how far they obey.</summary>
internal sealed partial class PenCard : Pressable
{
    private const float Edge = 6, StarsHigh = 17, NameHigh = 22, BarHigh = 10;
    private readonly Texture2D _paper;

    public PenCard(KitTools kit, ObeyingView of, Action does) : base(kit, does)
    {
        this.Meets(kit, of.Who.Unit);
        (_paper, TextureFilter) = (UnitCard.PaperOf(of.Who.Star), TextureFilterEnum.LinearWithMipmaps);
        FaceBox face = new(kit, of.Who.Unit, of.Who.Look);
        ColorRect foot = new() { Color = Colours.Card };
        StarRow stars = new(of.Who.Star) { IsCentred = true };
        Words name = new(of.Who.Name, TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Least = 10 };
        Ruler obeys = new(Colours.Good, BarHigh) { Full = (of.Has / of.Needs).AsShare(), More = (of.ThisWeek / of.Needs).AsShare() };
        foreach (Control part in new Control[] { face, foot, stars, name, obeys })
        {
            (part.CustomMinimumSize, part.MouseFilter) = (Vector2.Zero, MouseFilterEnum.Ignore);
            AddChild(part);
        }
        if (of.IsTrained) AddChild(new Icon(kit, Signs.Is + "trained-captive", null) { CustomMinimumSize = Vector2.Zero, Position = new(LodgerCard.Wide - 36, 4), Size = new(32, 32) });
        Resized += () =>
        {
            float wide = Size.X - 2 * Edge, under = Size.Y - Edge - NameHigh - BarHigh - 6;
            (face.Position, face.Size) = (new(Edge, Edge), new(wide, under - Edge));
            (foot.Position, foot.Size) = (new(Edge, under), new(wide, Size.Y - Edge - under));
            (stars.Position, stars.Size) = (new(Edge, under - StarsHigh), new(wide, StarsHigh));
            (name.Position, name.Size) = (new(Edge + 2, under), new(wide - 4, NameHigh));
            (obeys.Position, obeys.Size) = (new(Edge + 5, under + NameHigh), new(wide - 10, BarHigh));
        };
    }

    public override void _Draw()
    {
        UnitCard.DrawPaper(this, _paper, Size);
        DrawFocus(new(Vector2.Zero, Size));
    }
}
