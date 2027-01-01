using Godot;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.Jobs;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.AllJobs;

/// <summary>One building of the Jobs screen and its family.</summary>
internal sealed record WorkplaceView(BuildingPlateView Plate, BuildFamily Family);

/// <summary>A building on the paper of the Jobs screen, at the left as a sign or at the right as a row: how it looks says how it does, and what it thinks of the one in hand.</summary>
internal abstract partial class Workplace(KitTools kit, Action does) : Pressable(kit, does)
{
    private const float Faded = .42f;
    private static readonly StyleBoxFlat Ground = Rounded();

    /// <summary>None: a row that is still empty.</summary>
    public WorkplaceView? View { get; protected set; }

    /// <summary>What it thinks of the one who is held. Null: nobody is, or it hasn't been asked yet.</summary>
    public PlaceSays? Says
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            Number?.Gain = value is { Welcome: Welcome.Good or Welcome.Best } ? value.Gain : null;
            Modulate = value is { Welcome: Welcome.Refused or Welcome.None } ? Colors.White with { A = Faded } : Colors.White;
            QueueRedraw();
        }
    }

    /// <summary>They are held over it.</summary>
    public bool IsAsked { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    /// <summary>It is the one that is told about.</summary>
    public bool IsPicked { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    protected PlateNumberPart? Number { get; set; }
    private bool IsShort => View?.Plate.Number?.IsShort == true;

    public override void _Draw()
    {
        bool isGood = Says?.Welcome == Welcome.Good, isBest = Says?.Welcome == Welcome.Best;
        bool isUnder = IsAsked || State is PressState.Under or PressState.Pressed;
        Color ground = isBest ? Colours.Lit with { A = .55f } : isGood ? Colours.GoodOnDark with { A = .35f } : IsShort ? Colours.Bad with { A = .26f } : IsPicked || isUnder ? Colours.Card : Colors.Transparent;
        Color edge = IsPicked || isBest || IsAsked ? Colours.Focus : isGood ? Colours.Good : IsShort ? Colours.Bad : isUnder ? Colours.Gilt : Colors.Transparent;
        Ground.BgColor = ground;
        Ground.BorderColor = edge;
        Ground.SetBorderWidthAll(IsAsked || IsPicked ? 4 : 2);
        DrawStyleBox(Ground, new Rect2(Vector2.Zero, Size).Grow(-1));
        // A number that falls short stands on red.
        if (IsShort && Number is { Gain: null } number) DrawRect(new Rect2(number.Position, number.Size).GrowIndividual(7, -3, 7, -3), Colours.Bad);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-5));
    }

    protected void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }

    private static StyleBoxFlat Rounded()
    {
        StyleBoxFlat round = new() { AntiAliasing = true };
        round.SetCornerRadiusAll(9);
        return round;
    }
}
