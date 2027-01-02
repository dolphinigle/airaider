using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Tree;

/// <summary>A building of the tree. Full colour: it stands, with the seal of its tier, or could be built. Pale: it is closed, and its panel says what it needs (point 4438).</summary>
internal sealed partial class TreeSign : Pressable
{
    private const float Side = 122, Sign = 92, Seal = 46;
    /// <summary>The middle of the sign: there the lines meet.</summary>
    public static readonly Vector2 Middle = new(Side / 2, Sign / 2 + 2);

    /// <summary>A coloured picture as a washed-out photograph.</summary>
    private static readonly ShaderMaterial Pale = new()
    {
        Shader = new() { Code = "shader_type canvas_item; void fragment() { float grey = dot(COLOR.rgb, vec3(.3, .59, .11)); COLOR.rgb = mix(vec3(.71, .6, .46), vec3(.96, .91, .81), smoothstep(.04, .8, grey)); }" },
    };

    private readonly Action? _enters;

    public SignView View { get; }

    /// <param name="enters">A double click on one that stands.</param>
    public TreeSign(KitTools kit, SignView view, Action picks, Action enters) : base(kit, picks)
    {
        View = view;
        _enters = view.Tier is null ? null : enters;
        Size = CustomMinimumSize = new(Side, Side);
        Icon sign = new(kit, Signs.Of(view.Building), null) { CustomMinimumSize = Vector2.Zero, Position = new((Side - Sign) / 2, 2), Size = new(Sign, Sign) };
        if (view.State == SignState.Locked) sign.Material = Pale;
        AddChild(sign);
        AddChild(new Words(kit, view.Name, TextSize.Small, Weight.Darkest) { Align = HorizontalAlignment.Center, GivesWay = true, Least = 13, Position = new(1, Sign - 1), Size = new(Side - 2, Side - Sign) });
        if (view.Tier is { } tier) AddChild(new TierSeal(tier, Seal) { Position = new(Side - Seal - 2, -4) });
    }

    public bool IsPicked { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    public override void _GuiInput(InputEvent happened)
    {
        if (_enters is null || happened is not InputEventMouseButton { ButtonIndex: MouseButton.Left, Pressed: true, DoubleClick: true })
        {
            base._GuiInput(happened);
            return;
        }
        AcceptEvent();
        Kit.Sound(PressSound);
        _enters();
    }

    public override void _Draw()
    {
        if (IsPicked || State is PressState.Under or PressState.Pressed)
        {
            Framed.Card(this, new(Vector2.Zero, Size), Colours.Card with { A = IsPicked ? 1 : .75f }, IsPicked ? Colours.Gilt : Colors.Transparent);
        }
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-3));
    }
}
