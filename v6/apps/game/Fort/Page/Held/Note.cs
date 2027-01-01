using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>The short note beside whoever is held: what they would add, whose place they take, or in red why not.</summary>
internal sealed partial class Note : PanelContainer
{
    private const int Picture = 34, Face = 40;
    private readonly VBoxContainer _rows = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly KitTools _kit;

    public Note(KitTools kit)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        _rows.AddThemeConstantOverride("separation", 2);
        AddChild(_rows);
    }

    public void Show(PlaceSays says)
    {
        foreach (Node old in _rows.GetChildren())
        {
            _rows.RemoveChild(old);
            old.QueueFree();
        }
        AddThemeStyleboxOverride("panel", Ground(says.Welcome));
        foreach (Seq<NotePart> parts in says.Rows)
        {
            HBoxContainer row = new() { MouseFilter = MouseFilterEnum.Ignore };
            row.AddThemeConstantOverride("separation", 7);
            foreach (NotePart part in parts) row.AddChild(Made(part));
            _rows.AddChild(row);
        }
        ResetSize();
    }

    private Control Made(NotePart part) => part switch
    {
        NoteIcon icon => new Sign(_kit, icon),
        NoteFace face => new PictureBox(_kit, $"people/{face.Look}/face-1", fills: true) { CustomMinimumSize = new(Face, Face), SizeFlagsVertical = SizeFlags.ShrinkCenter, MouseFilter = MouseFilterEnum.Ignore },
        NoteGain gain => new Words(Numbers.Change(gain.Gain), TextSize.Heading, Weight.Heavy) { Ink = gain.Gain < Amount.Zero ? Colours.BadOnDark : Colours.GoodOnDark },
        NoteWords words => new Words(words.Says, TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark },
        _ => new Arrow(),
    };

    private static StyleBoxFlat Ground(Welcome welcome)
    {
        StyleBoxFlat ground = new()
        {
            BgColor = welcome == Welcome.Refused ? Colours.Bad with { A = .95f } : Colours.Plate with { A = .95f },
            AntiAliasing = true,
            ShadowColor = Colors.Black with { A = .5f },
            ShadowSize = 5,
            BorderColor = welcome switch { Welcome.Best => Colours.Lit, Welcome.Good => Colours.GoodOnDark, Welcome.Refused => Colours.BadOnDark, _ => Colours.Gilt },
            ContentMarginLeft = 12,
            ContentMarginRight = 14,
            ContentMarginTop = 6,
            ContentMarginBottom = 6,
        };
        ground.SetBorderWidthAll(2);
        ground.SetCornerRadiusAll(10);
        return ground;
    }

    /// <summary>An icon, struck out where it is what somebody lacks.</summary>
    private sealed partial class Sign : Control
    {
        private readonly bool _isStruck;

        public Sign(KitTools kit, NoteIcon icon)
        {
            (_isStruck, MouseFilter, CustomMinimumSize, SizeFlagsVertical) = (icon.IsStruck, MouseFilterEnum.Ignore, new(Picture, Picture), SizeFlags.ShrinkCenter);
            Icon picture = new(kit, icon.Key, null) { CustomMinimumSize = Vector2.Zero, ShowBehindParent = true };
            picture.SetAnchorsPreset(LayoutPreset.FullRect);
            AddChild(picture);
        }

        public override void _Draw()
        {
            if (!_isStruck) return;
            DrawLine(new(3, Size.Y - 3), new(Size.X - 3, 3), Colours.Ink, 7, true);
            DrawLine(new(3, Size.Y - 3), new(Size.X - 3, 3), Colours.Card, 3.5f, true);
        }
    }

    private sealed partial class Arrow : Control
    {
        public Arrow() => (CustomMinimumSize, MouseFilter) = (new(22, Picture), MouseFilterEnum.Ignore);

        public override void _Draw()
        {
            float middle = Size.Y / 2;
            DrawLine(new(1, middle), new(Size.X - 7, middle), Colours.OnDark, 3, true);
            DrawColoredPolygon([new(Size.X - 9, middle - 7), new(Size.X, middle), new(Size.X - 9, middle + 7)], Colours.OnDark);
        }
    }
}
