using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A captive in the Obedience Classroom: whose turn it is, who, how far with the price under it, the weeks, and the buttons. Who obeys has the one button with the price.</summary>
internal sealed partial class ObeyingRow : Control
{
    public const float High = 78;
    private const float Turn = 38, Face = 72, Side = 54, Apart = 5;
    private readonly KitTools _kit;
    private readonly Action<Command> _does;
    private readonly PictureBox _face;
    private readonly Printing _print = new();
    private readonly Icon _glass, _coin, _tick;
    private readonly Toggle _first, _sells, _rests;
    private WordButton? _price;
    private ObeyingView? _of;

    public ObeyingRow(KitTools kit, Action<Command> does)
    {
        (_kit, _does, MouseFilter) = (kit, does, MouseFilterEnum.Pass);
        _face = new(kit, "icons/" + Signs.Is + "captive", fills: true) { Position = new(Turn, 3), Size = new(Face, Face) };
        _glass = Icon.OfPicture(kit, "icons/time/weeks-left", Line.Of("fort-page/inside/weeks-to-obey"), default);
        _coin = Icon.OfPicture(kit, "icons/" + Signs.Numbers + "gold", Line.Of("fort-page/inside/price"), default);
        _tick = Icon.OfPicture(kit, "icons/" + Signs.Is + "trained-captive", Line.Of("people/obeys"), default);
        _first = new(kit, "buttons/train-first", Line.Of("fort-page/inside/train-first"), () => does(_of!.First)) { HasEdge = true };
        _sells = new(kit, "buttons/train-then-sell", Line.Of("fort-page/inside/train-then-sell"), () => does(_of!.Sale.Does)) { HasEdge = true };
        _rests = new(kit, "buttons/keep-no-training", Line.Of("fort-page/inside/no-training"), () => { if (_of!.Rest is { } rest) does(rest); }) { HasEdge = true };
        foreach (Control part in new Control[] { _face, _print, _glass, _coin, _tick, _first, _sells, _rests }) AddChild(part);
        Resized += Lay;
    }

    public void Show(ObeyingView of)
    {
        if (of == _of) return;
        _of = of;
        Lay();
    }

    public override void _Draw() => DrawLine(new(0, Size.Y + 5), new(Size.X, Size.Y + 5), Colours.Low with { A = .35f }, 1.5f);

    private void Lay()
    {
        if (_of is not { } of || Size.X <= 0) return;
        bool isTrained = of.IsTrained;
        _face.Key = $"people/{of.Who.Look}/face-1";
        _print.Clear();
        _print.Frame(new Rect2(_face.Position, _face.Size).Grow(1), Colors.Transparent, Colours.Ink, 2, 4);
        float deeds = Size.X - 3 * Side - 2 * Apart, name = Turn + Face + 10, bar = deeds - 166, ruler = 96;
        _tick.Visible = isTrained;
        (_tick.Position, _tick.Size) = (new(0, (High - 32) / 2), new(32, 32));
        if (!isTrained) _print.Text(of.Place is { } place ? $"{place}" : "–", new(0, 0, Turn - 6, High), 26, Colours.Ink, align: HorizontalAlignment.Center);
        _print.Text(of.Who.Name, new(name, 6, bar - name - 8, 36), 23, Colours.Ink);
        _print.Stars(new Vector2(name, 46), 20, of.Who.Star);

        Share full = (of.Has / of.Needs).AsShare();
        _print.Ruler(new(bar, 8, ruler, 28), full, Colours.Good, (of.ThisWeek / of.Needs).AsShare());
        _print.Text($"{Numbers.Rounded(of.Has)}/{Numbers.Rounded(of.Needs)}", new(bar + 3, 8, ruler - 6, 28), 17, Colours.Ink, align: HorizontalAlignment.Center);
        (_coin.Position, _coin.Size) = (new(bar, 43), new(26, 26));
        _print.Text(Numbers.Rounded(of.Sale.Gold), new(bar + 30, 42, ruler - 30, 28), 19, of.Sale.IsForBuyer ? Colours.High : Colours.Ink);
        _glass.Visible = of.Weeks is not null;
        (_glass.Position, _glass.Size) = (new(bar + ruler + 8, (High - 30) / 2), new(30, 30));
        if (of.Weeks is { } weeks) _print.Text($"{weeks}", new(bar + ruler + 40, 0, 22, High), 22, Colours.Ink);
        LayButtons(of, isTrained, deeds);
    }

    private void LayButtons(ObeyingView of, bool isTrained, float from)
    {
        (_first.Visible, _sells.Visible, _rests.Visible) = (!isTrained, !isTrained, !isTrained);
        _price?.QueueFree();
        _price = null;
        if (isTrained)
        {
            Line says = of.Sale.IsSet ? Line.Of("fort-page/inside/leaves") : Line.Of("fort-page/inside/sell");
            AddChild(_price = new(_kit, says, () => _does(of.Sale.Does), of.Sale.IsSet ? Deed.Plain : Deed.Main) { WhyNot = of.Sale.WhyNot is { } no ? [no] : [] });
            (_price.Position, _price.Size) = (new(from, (High - 54) / 2), new(Size.X - from, 54));
            return;
        }
        (_first.IsOn, _sells.IsOn, _rests.IsOn) = (of.IsFirst, of.Sale.IsSet, of.Rests);
        Seq<Line> busy = of.WhyNot is { } why ? [why] : [];
        (_first.WhyNot, _rests.WhyNot, _sells.WhyNot) = (busy, busy, busy.Count > 0 ? busy : of.Sale.WhyNot is { } cant ? [cant] : []);
        Toggle[] all = [_first, _sells, _rests];
        for (int i = 0; i < all.Length; i++) (all[i].Position, all[i].Size) = (new(from + i * (Side + Apart), (High - Side) / 2), new(Side, Side));
    }
}
