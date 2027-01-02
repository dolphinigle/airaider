using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>
/// What the player is doing right now, while the game waits for their next press: "What goes here?". It stands at the top of the screen in the middle, as large as
/// a banner, until it is done or given up; every page says it this way (D-1103 point 4670). What lies under its plate can be pressed all the same.
/// </summary>
internal sealed partial class WhatNow : Control
{
    /// <summary>So much it covers from its top, with its buttons.</summary>
    public const float High = 186;

    private const float Wide = 760, PlateHigh = 182, ButtonsHigh = 42, Between = 10;
    private const double Opens = .19;
    private readonly KitTools _kit;
    private readonly Control _banner = new() { MouseFilter = MouseFilterEnum.Ignore, Size = new(Wide, PlateHigh), PivotOffset = new(Wide / 2, PlateHigh / 2) };
    private readonly Plate _plate;
    private readonly HBoxContainer _buttons = new() { MouseFilter = MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.Center, Position = new(0, High - ButtonsHigh), Size = new(Wide, ButtonsHigh) };
    private Words? _says;

    public WhatNow(KitTools kit)
    {
        (_kit, _plate, Visible, MouseFilter) = (kit, kit.Tables.Read<Dictionary<string, Plate>>("quest-ui/plates")["plain"], false, MouseFilterEnum.Ignore);
        Size = CustomMinimumSize = new(Wide, High);
        _banner.AddChild(new PictureBox(kit, $"quest-ui/titles/{_plate.Picture}") { Size = _banner.Size });
        _buttons.AddThemeConstantOverride("separation", (int)Between);
        foreach (Control part in new[] { _banner, _buttons }) AddChild(part);
    }

    /// <summary>What it says now. None: nothing is waited for.</summary>
    internal string? Said => Visible ? _says?.Text : null;

    /// <param name="buttons">How it is given up, and what else can be done instead.</param>
    public void Show(Line says, params ReadOnlySpan<Control> buttons)
    {
        bool comes = !Visible;
        Clear();
        Calm calm = _plate.Calm;
        _banner.AddChild(_says = new(_kit, says, TextSize.Key, Weight.Heavy)
        {
            Ink = new(_plate.Ink),
            IsSign = true,
            GivesWay = true,
            Align = HorizontalAlignment.Center,
            Position = new(Wide * (1 - calm.Wide) / 2, PlateHigh * calm.Top),
            Size = new(Wide * calm.Wide, PlateHigh * (calm.Low - calm.Top)),
        });
        foreach (Control button in buttons) _buttons.AddChild(button);
        Visible = true;
        if (!comes) return;
        // It opens from its middle, as the titles do.
        _banner.Scale = new(.01f, 1);
        CreateTween().TweenProperty(_banner, "scale", Vector2.One, Opens).SetTrans(Tween.TransitionType.Back).SetEase(Tween.EaseType.Out);
    }

    /// <summary>It is done, or given up.</summary>
    public void End()
    {
        Clear();
        Visible = false;
    }

    private void Clear()
    {
        foreach (Node old in _buttons.GetChildren()) old.QueueFree();
        _says?.QueueFree();
        _says = null;
    }
}
