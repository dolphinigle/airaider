using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>Those a story is about, cut out of paper, side by side from the left: each stands on the row's lower edge, with their name at their feet.</summary>
internal sealed partial class CastRow : Control
{
    /// <summary>So much their names need below it.</summary>
    public const float Under = 32;
    /// <summary>No higher, or a grown man is larger than he is drawn and looks soft.</summary>
    public const float Highest = 217;
    private const float Person = 190, Near = .82f, Outline = 3, ShadowFlat = .22f, Apart = 6;
    private static readonly GradientTexture2D Soft = new() { Width = 64, Height = 64, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [Colours.Dark with { A = .6f }, Colours.Dark with { A = 0 }], Offsets = [.2f, 1] } };
    private readonly Seq<CastView> _cast;
    private readonly Figures _figures;
    private readonly List<(TextureRect Shadow, Figure Figure, NamePlate? Name, Control Spot)> _people = [];

    public CastRow(KitTools kit, Seq<CastView> cast, bool hasNames = true)
    {
        (_cast, _figures, MouseFilter) = (cast, new(kit.Tables), MouseFilterEnum.Ignore);
        foreach (CastView one in cast) _people.Add((new() { Texture = Soft, ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, MouseFilter = MouseFilterEnum.Ignore }, new(kit) { Outline = Outline }, hasNames ? new(one.Name) : null, new Control { MouseFilter = MouseFilterEnum.Ignore }.Meets(kit, one.Unit)));
        // No shadow falls on anybody, and nobody stands before a name.
        foreach (Control part in _people.Select(one => (Control)one.Shadow).Concat(_people.Select(one => one.Figure)).Concat(_people.Select(one => one.Name).OfType<Control>()).Concat(_people.Select(one => one.Spot))) AddChild(part);
        Resized += Place;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    /// <summary>Their drawing in the pose of the story.</summary>
    public static FigureView DrawnAs(CastView who) => new(who.Look.Name, who.Pose.ToString().ToLowerInvariant());

    /// <summary>A grown man is as high as the row; whoever is taller stands over it.</summary>
    private void Place()
    {
        float centimetre = Size.Y / Person, left = 0;
        for (int i = 0; i < _people.Count; i++)
        {
            (TextureRect shadow, Figure figure, NamePlate? name, Control spot) = _people[i];
            FigureView drawn = DrawnAs(_cast[i]);
            // By their own width: a spear or a tail must not reach into the next column.
            Pose pose = _figures.Of(drawn);
            float wide = pose.SizeAt(centimetre).X;
            Vector2 feet = new(left + wide * pose.Feet.X, Size.Y);
            figure.Show(drawn, _cast[i].Unit.Number, centimetre, feet);
            (shadow.Size, shadow.Position) = (new(wide, wide * ShadowFlat), feet - new Vector2(wide, wide * ShadowFlat) / 2);
            if (name is not null) name.Position = new Vector2(Math.Max(left, feet.X - name.Size.X / 2), feet.Y + 2).Round();
            (spot.Position, spot.Size) = (new(left, 0), new(wide, Size.Y));
            left += Math.Max(wide * Near, name is null ? 0 : name.Size.X + Apart);
        }
    }
}

/// <summary>Somebody's name at their feet.</summary>
internal sealed partial class NamePlate : Control
{
    private static readonly StyleBoxFlat Paper = Sheet.LookOf(SheetKind.Tip);

    public NamePlate(string name)
    {
        Words says = new(name, TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center };
        Size = new(Words.WidthOf(name, TextSize.Small, Weight.Heavy) + 22, 30);
        (says.Size, MouseFilter) = (Size, MouseFilterEnum.Ignore);
        AddChild(says);
    }

    public override void _Draw() => DrawStyleBox(Paper, new(Vector2.Zero, Size));
}
