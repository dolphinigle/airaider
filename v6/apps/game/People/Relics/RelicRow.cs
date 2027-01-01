using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Relics;

/// <summary>A relic in a list: its stars, what it does, and who wears it; or why it can't be had here.</summary>
internal sealed partial class RelicRow : Pressable
{
    private const float Left = 102;
    private const int MostEffects = 3;
    private readonly PictureBox _picture, _holder;
    private readonly Printing _print = new();
    private readonly Icon[] _signs;
    private readonly Action<RelicCardView> _picks;
    private RelicCardView? _of;
    private Line? _whyNot;
    private bool _isPicked;

    public RelicRow(KitTools kit, Action<RelicCardView> picks) : base(kit, () => { })
    {
        _picks = picks;
        _picture = new(kit, "icons/menus-and-layers/relics") { Position = new(18, 4), Size = new(70, 70) };
        _holder = new(kit, "icons/menus-and-layers/relics", fills: true) { Size = new(44, 44) };
        _signs = [.. Enumerable.Range(0, MostEffects).Select(_ => Icon.OfPicture(kit, "icons/menus-and-layers/relics", null, new(0, 0, 28, 28)))];
        foreach (Control part in new Control[] { _picture, _holder, _print }.Concat(_signs)) AddChild(part);
        Resized += Lay;
    }

    public void Show(RelicCardView of, Line? whyNot, bool isPicked)
    {
        if (of == _of && isPicked == _isPicked && whyNot == _whyNot) return;
        (_of, _whyNot, _isPicked) = (of, whyNot, isPicked);
        WhyNot = whyNot is null ? [] : [whyNot];
        Modulate = whyNot is null ? Colors.White : new(1, 1, 1, .6f);
        Lay();
    }

    public override void _Draw()
    {
        bool isUnder = State is PressState.Under or PressState.Pressed;
        Framed.Card(this, new(Vector2.Zero, Size), _isPicked ? Colours.PickedCard : isUnder ? Colours.Under.Ground : Colours.Card, _of is null ? Colours.Ink : _isPicked ? Colours.Picked : Colours.Rarity(_of.Star.Whole));
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-5));
    }

    protected override void Act() => _picks(_of!);

    private void Lay()
    {
        if (_of is not { } of || Size.X <= 0) return;
        _print.Clear();
        foreach ((int at, Icon sign) in _signs.Index()) sign.Visible = _whyNot is null && at < of.Effects.Count;
        _picture.Key = "relics/" + of.Thing;
        _holder.Visible = of.Holder is not null;
        if (of.Holder is { } holder) (_holder.Key, _holder.Position) = ($"people/{holder.Look}/face-1", new(Size.X - 54, 6));
        _print.Text(Kit.Book.Say(of.Name), new(Left, 5, Size.X - Left - 60, 32), 24, Colours.Ink);
        _print.Stars(new Vector2(Left, 45), 20, of.Star);
        float x = Left + Stars.Wide(of.Star, 20) + 16;
        if (_whyNot is { } why)
        {
            _print.Text(Kit.Book.Say(why), new(x, 40, Size.X - x - 10, 30), 18, Colours.Faint, Weight.Bold);
            QueueRedraw();
            return;
        }
        const float Side = 28;
        float each = Math.Min(112, (Size.X - x - (of.Holder is null ? 10 : 62)) / Math.Max(1, of.Effects.Count));
        foreach ((int at, EffectView effect) in of.Effects.Index())
        {
            _signs[at].Key = "icons/" + RelicSigns.Of(effect.What);
            (_signs[at].Says, _signs[at].Position) = (effect.Name, new(x + at * each, 41));
            _print.Text(RelicSigns.Says(effect.Plus, effect.Share), new(x + at * each + Side + 3, 40, each - Side - 6, 30), 19, Colours.Ink);
        }
        QueueRedraw();
    }
}
