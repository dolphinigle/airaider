using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fame;

/// <summary>A tier on the wall: its painting with its name, and beside it its steps along a rail, each with what it gives.</summary>
internal sealed partial class TierRow : Control
{
    public const float High = 306;
    private const float PaintingWide = 404, RailAt = 250, RailHigh = 12, First = 440, CardTop = 78, People = 36, Overlap = .5f, ChipWide = 84, ChipHigh = 44, CardGap = 8, RailWide = 92;
    private readonly KitTools _kit;
    private readonly Paintings _paintings;
    private readonly Action<TierOnWall> _looksAt;
    private TierOnWall? _tier;
    private PrestigePageView? _all;
    private float _gone;

    /// <param name="looksAt">Its painting was pressed.</param>
    public TierRow(KitTools kit, Paintings paintings, Action<TierOnWall> looksAt)
    {
        (_kit, _paintings, _looksAt, MouseFilter) = (kit, paintings, looksAt, MouseFilterEnum.Pass);
        Resized += Lay;
    }

    public void Show(PrestigePageView all, int at)
    {
        (_all, _tier) = (all, all.Tiers[at]);
        Lay();
    }

    public override void _Draw()
    {
        if (_tier is null) return;
        Rect2 rail = new(PaintingWide - 2, RailAt - RailHigh / 2, Size.X - PaintingWide, RailHigh);
        DrawRect(rail, Colours.Dark);
        DrawRect(rail with { Size = new(_gone, RailHigh) }, Colours.PrestigeSoon);
        DrawRect(rail, Colours.TabLine, false, 2, true);
    }

    private void Lay()
    {
        if (Size.X <= 0 || _tier is not { } tier || _all is not { } all) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        bool isReached = tier.Week is not null, isPainted = isReached && _paintings.Has(tier.Key);
        FramedPainting painting = new(_kit) { Size = new(PaintingWide, PaintingWide / FramedPainting.Ratio), Modulate = isReached ? Colors.White : new(.86f, .82f, .84f) };
        painting.Cloth.Visible = !isPainted;
        if (isPainted) painting.Painted = _paintings.Of(tier.Key);
        AddChild(painting);
        NamePlate plate = new(_kit, tier.Name, tier.Week is { } week ? Line.Of("prestige/level-in-week", ("level", Amount.Of(tier.Order)), ("week", Amount.Of(week))) : Line.Of("prestige/level", ("level", Amount.Of(tier.Order))), isReached);
        plate.Position = new((PaintingWide - plate.Size.X) / 2, painting.Size.Y - 18);
        AddChild(plate);
        if (isPainted) AddChild(new LookAt(_kit, () => _looksAt(tier)) { Size = painting.Size });

        float[] wide = [.. tier.Rungs.Select(WideOf)];
        float room = Size.X - First - 24, between = tier.Rungs.Count < 2 ? 0 : Math.Max(CardGap, (room - wide.Sum()) / (tier.Rungs.Count - 1)), x = First;
        Key<Prestige.Rung>? next = all.Tiers.SelectMany(one => one.Rungs).FirstOrDefault(rung => !rung.IsPaid)?.Key;
        List<(Amount At, float Left, float Right)> chips = [];
        foreach ((int at, RungView rung) in tier.Rungs.Index())
        {
            LayRung(rung, x, wide[at], isNext: rung.Key == next, comesWithNews: at == 0 && (tier.IsWaiting || !rung.IsPaid));
            float middle = x + wide[at] / 2;
            chips.Add((rung.At, middle - ChipWide / 2, middle + ChipWide / 2));
            x += wide[at] + between;
        }
        _gone = GoneTo(all, tier, chips) - PaintingWide;
        if (all.Now is { } now && all.Tiers[now] == tier) LayHeld(all.Held, _gone + PaintingWide);
        QueueRedraw();
    }

    private static int CardsOf(RungView rung) => rung.Gives.Count + (rung.Opens.Count > 0 ? 1 : 0);

    /// <summary>Two stand beside each other; more lie on each other.</summary>
    private static float WideOf(RungView rung) => CardsOf(rung) switch { <= 1 => Prize.Small.X, 2 => Prize.Small.X * 2 + CardGap, var many => Prize.Small.X * (1 + (many - 1) * Overlap) };

    private void LayRung(RungView rung, float x, float wide, bool isNext, bool comesWithNews)
    {
        int cards = CardsOf(rung);
        float step = cards < 2 ? 0 : (wide - Prize.Small.X) / (cards - 1);
        Line? when = comesWithNews ? Line.Of("prestige/with-its-news") : null;
        bool isPast = rung.IsPaid && !comesWithNews, isFar = !rung.IsPaid && !isNext;
        Prize[] all = [.. rung.Gives.Select(loot => Prize.Of(_kit, loot, Prize.Small, when, isPast, isFar)), .. rung.Opens.Count > 0 ? new[] { Prize.Opens(_kit, rung.Opens, Prize.Small, rung.IsPaid, isFar) } : []];
        foreach ((int at, Prize prize) in all.Index())
        {
            prize.Position = new(x + at * step, CardTop);
            AddChild(prize);
        }
        if (rung.Manpower > Amount.Zero) AddChild(Row(new(x + wide / 2 - 50, CardTop - People - 12, 100, People), new Icon(_kit, Signs.Numbers + "manpower", Line.Of("prestige/manpower")) { CustomMinimumSize = new(People, People), Material = Colours.Edged },
            new Words(Numbers.Change(rung.Manpower), TextSize.Strong, Weight.Heavy) { Ink = rung.IsPaid ? Colours.OnDark : Colours.GoodOnDark }));
        Chip chip = new(_kit, rung.At, rung.IsPaid, isNext) { Position = new(x + (wide - ChipWide) / 2, RailAt - ChipHigh / 2), Size = new(ChipWide, ChipHigh) };
        AddChild(chip);
    }

    /// <summary>How far along the rail the company is: between two steps by the share of the way.</summary>
    private float GoneTo(PrestigePageView all, TierOnWall tier, List<(Amount At, float Left, float Right)> chips)
    {
        int reached = chips.FindLastIndex(chip => chip.At <= all.Held);
        if (reached < 0) return PaintingWide;
        Amount? after = reached + 1 < chips.Count ? chips[reached + 1].At : all.Tiers.SkipWhile(one => one != tier).Skip(1).FirstOrDefault()?.Rungs[0].At;
        float from = chips[reached].Right, to = reached + 1 < chips.Count ? chips[reached + 1].Left : Size.X;
        if (after is not { } next || all.Held >= next) return Size.X;
        return from + (to - from) * ((all.Held - chips[reached].At) / (next - chips[reached].At)).AsShare().Parts / Share.Whole;
    }

    private void LayHeld(Amount held, float at)
    {
        HBoxContainer row = Row(default, new Icon(_kit, Signs.Numbers + "prestige", null) { CustomMinimumSize = new(32, 32) }, new Words(Numbers.Rounded(held), TextSize.Strong, Weight.Heavy) { Ink = Colours.OnDark });
        float wide = row.GetCombinedMinimumSize().X + 56;
        Ornament plate = new(_kit, "plate") { Size = new(wide, 40), Position = new(Math.Clamp(at - wide / 2, First - 20, Size.X - wide - RailWide), High - 40) };
        (row.Position, row.Size) = (Vector2.Zero, plate.Size);
        plate.AddChild(row);
        AddChild(plate);
    }

    private static HBoxContainer Row(Rect2 place, params Control[] parts)
    {
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore, Position = place.Position, Size = place.Size };
        row.AddThemeConstantOverride("separation", 4);
        foreach (Control part in parts) row.AddChild(part);
        return row;
    }

    /// <summary>How much Prestige a step takes: bright once it was reached, lit when it is the next.</summary>
    private sealed partial class Chip : Control
    {
        private readonly bool _isNext;

        public Chip(KitTools kit, Amount at, bool isPaid, bool isNext)
        {
            (_isNext, MouseFilter) = (isNext, MouseFilterEnum.Ignore);
            Ornament plate = new(kit, "plate") { Dye = isPaid || isNext ? Colors.White : new(.5f, .46f, .46f) };
            Words number = new(Numbers.Rounded(at), TextSize.Plain, Weight.Heavy) { Ink = isPaid || isNext ? Colours.OnDark : Colours.Gilt, Align = HorizontalAlignment.Center, GivesWay = true };
            foreach (Control part in new Control[] { plate, number })
            {
                part.SetAnchorsPreset(LayoutPreset.FullRect);
                AddChild(part);
            }
        }

        public override void _Draw()
        {
            if (_isNext) DrawRect(new Rect2(Vector2.Zero, Size).Grow(3), Colours.Lit with { A = .8f }, false, 3, true);
        }
    }

    /// <summary>The painting is a button: it opens large.</summary>
    private sealed partial class LookAt(KitTools kit, Action does) : Pressable(kit, does)
    {
        public override void _Draw()
        {
            if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colours.Lit with { A = .12f });
        }
    }
}
