using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page;

/// <summary>Free Prestige with its change and the weeks of grace; under it how near the next reward is, the gift at its end.</summary>
internal sealed partial class PrestigePart : Control
{
    private const float GaugeHigh = 9, GaugeDown = 32, Gift = 20, Least = 118;
    private readonly PrestigeView _prestige;
    private readonly HBoxContainer _row = new() { MouseFilter = MouseFilterEnum.Ignore };

    public PrestigePart(KitTools kit, PrestigeView prestige)
    {
        (_prestige, MouseFilter) = (prestige, MouseFilterEnum.Ignore);
        _row.AddThemeConstantOverride("separation", 4);
        _row.AddChild(BarThing.Number(prestige.Free));
        if (BarThing.Change(prestige.Change) is { } change) _row.AddChild(change);
        if (prestige.Grace is { } grace)
        {
            _row.AddChild(new Icon(kit, "time/grace-weeks", null) { CustomMinimumSize = new(22, 22) });
            _row.AddChild(new Words(Numbers.Rounded(Amount.Of(grace)), TextSize.Small, Weight.Bold));
        }
        AddChild(_row);
        if (prestige.Next is null)
        {
            // Nothing to work towards: it is a number like the others.
            _row.Alignment = BoxContainer.AlignmentMode.Center;
            CustomMinimumSize = new(_row.GetCombinedMinimumSize().X, 0);
            _row.SetAnchorsPreset(LayoutPreset.FullRect);
            return;
        }
        float wide = Math.Max(Least, _row.GetCombinedMinimumSize().X + 8);
        CustomMinimumSize = new(wide, TopBar.High);
        _row.Position = new(0, -1);
        AddChild(new Icon(kit, "company-numbers/next-prize", null) { CustomMinimumSize = new(Gift, Gift), Position = new(wide - Gift, GaugeDown - 9), Size = new(Gift, Gift) });
    }

    public override void _Draw()
    {
        if (_prestige.Next is not { } next) return;
        const float Whole = Share.Whole;
        Rect2 gauge = new(0, GaugeDown, Size.X - Gift - 3, GaugeHigh);
        DrawRect(gauge, Colours.Card);
        DrawRect(gauge with { Size = new(gauge.Size.X * next.AfterWeek.Parts / Whole, GaugeHigh) }, Colours.PrestigeSoon);
        DrawRect(gauge with { Size = new(gauge.Size.X * next.ToNext.Parts / Whole, GaugeHigh) }, Colours.Prestige);
        DrawRect(gauge, Colours.Ink, false, 1.6f, true);
    }
}

/// <summary>The shield with the tier the company has reached.</summary>
internal sealed partial class TierShield : Control
{
    public TierShield(int tier)
    {
        PrintedBox shield = new("shield", 42);
        (CustomMinimumSize, MouseFilter, SizeFlagsVertical) = (shield.CustomMinimumSize, MouseFilterEnum.Ignore, SizeFlags.ShrinkCenter);
        shield.SetAnchorsPreset(LayoutPreset.FullRect);
        Words number = new(Numbers.Rounded(Amount.Of(tier)), TextSize.Plain, Weight.Heavy) { Ink = Colours.Card, Align = HorizontalAlignment.Center };
        number.SetAnchorsPreset(LayoutPreset.FullRect);
        number.OffsetBottom = -5;
        AddChild(shield);
        AddChild(number);
    }
}
