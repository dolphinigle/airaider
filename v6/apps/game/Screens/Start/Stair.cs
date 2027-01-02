using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Screens.Start;

/// <summary>One skill or attribute and all it can be: a step for each, and on it as many coins as it costs (E-0694's mock). So the last half star is seen to be dear.</summary>
internal sealed partial class Stair : Control
{
    private const float NameWide = 112, Gap = 4;
    private readonly KitTools _kit;
    private readonly Action<Command> _does;
    private readonly Icon _sign;
    private readonly Words _name = new("", TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true };
    private readonly List<Step> _steps = [];

    public Stair(KitTools kit, Action<Command> does)
    {
        (_kit, _does) = (kit, does);
        _sign = new(kit, "buttons/do", null) { CustomMinimumSize = Vector2.Zero };
        AddChild(_sign);
        AddChild(_name);
    }

    public void Show(string sign, Line name, Seq<StepForSale> steps)
    {
        float high = Size.Y;
        (_sign.Key, _sign.Position, _sign.Size) = ("icons/" + sign, new((NameWide - 88) / 2, high / 2 - 74), new(88, 88));
        (_name.Text, _name.Position, _name.Size) = (_kit.Book.Say(name), new(0, high / 2 + 20), new(NameWide, 52));
        while (_steps.Count < steps.Count)
        {
            _steps.Add(new(_kit, _does));
            AddChild(_steps[^1]);
        }
        float wide = (Size.X - NameWide - (steps.Count - 1) * Gap) / steps.Count;
        for (int i = 0; i < _steps.Count; i++)
        {
            _steps[i].Visible = i < steps.Count;
            if (i >= steps.Count) continue;
            (_steps[i].Position, _steps[i].Size) = (new(NameWide + i * (wide + Gap), 0), new(wide, high));
            _steps[i].Show(steps[i]);
        }
    }

    private sealed partial class Step(KitTools kit, Action<Command> does) : Pressable(kit, () => { })
    {
        private const float Foot = 62, CoinWide = 46, CoinFlat = .36f, SkillCoin = 3.4f, AttributeCoin = 1.5f;
        private StepForSale? _of;

        protected override string PressSound => _of!.Takes > 0 ? "coins-few" : "click";

        public void Show(StepForSale of)
        {
            _of = of;
            WhyNot = of.IsTooDear ? [Line.Of("start/too-dear")] : [];
            QueueRedraw();
        }

        protected override void Act() => does(_of!.Does);

        public override void _Ready() => TextureFilter = TextureFilterEnum.LinearWithMipmaps;

        public override void _Draw()
        {
            if (_of is not { } of) return;
            Rect2 box = new(Vector2.Zero, Size);
            if (of.IsNow) Framed.Card(this, box, Colours.PickedCard, Colours.Picked);
            else if (State is PressState.Under or PressState.Pressed) Framed.Card(this, box, Colours.Card, Colours.Sunk);
            Color light = of.IsTooDear ? new(1, 1, 1, .45f) : Colors.White;
            Coins(of, light);
            Font font = Type.Of(Weight.Heavy);
            Color ink = (of.IsTooDear ? Colours.Faint : Colours.Ink) with { A = light.A < 1 ? .7f : 1 };
            if (of.Price != 0) Middle(font, of.Price < 0 ? $"+{-of.Price}" : $"{of.Price}", Size.Y - Foot + 2, 18, of.Price < 0 ? Colours.High : ink);
            if (of.Points is { } points) Middle(font, Numbers.Rounded(points), Size.Y - Foot + 26, 24, ink);
            else if (of.Star is { } star) Has(font, star, ink, light);
            else Middle(font, Kit.Book.Say(Line.Of("start/none")), Size.Y - Foot + 30, 17, ink);
            DrawFocus(box.Grow(-4));
        }

        /// <summary>Flat ones on top of each other, seen from the side.</summary>
        private void Coins(StepForSale of, Color light)
        {
            Texture2D coin = Printed.Of("coin");
            float each = of.Star is null ? AttributeCoin : SkillCoin, flat = CoinWide * CoinFlat, x = (Size.X - CoinWide) / 2, ground = Size.Y - Foot - flat;
            Color tint = (of.Price < 0 ? new Color(.55f, .95f, .6f) : Colors.White) * light;
            for (int i = 0; i < Math.Abs(of.Price); i++)
                DrawTextureRect(coin, new(x, ground - i * each, CoinWide, flat), false, i == Math.Abs(of.Price) - 1 ? tint : tint.Darkened(i % 2 == 0 ? .22f : .05f));
        }

        private void Has(Font font, Star star, Color ink, Color light)
        {
            const int Letters = 24;
            const float One = 21;
            string says = (star.Whole, star.IsHalf) switch { (var whole, false) => $"{whole}", (var whole, true) => $"{whole}½" };
            float wide = font.GetStringSize(says, fontSize: Letters).X, x = (Size.X - wide - One - 2) / 2, y = Size.Y - Foot + 26;
            DrawString(font, new(x, y + font.GetAscent(Letters) - 2), says, fontSize: Letters, modulate: ink);
            if (light.A == 1) Stars.Draw(this, new(x + wide + 2, y + 4), One, Star.Of(1));
        }

        private void Middle(Font font, string says, float y, int letters, Color ink) =>
            DrawString(font, new((Size.X - font.GetStringSize(says, fontSize: letters).X) / 2, y + font.GetAscent(letters) - 2), says, fontSize: letters, modulate: ink);
    }
}
