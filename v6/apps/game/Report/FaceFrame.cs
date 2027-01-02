using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Report;

/// <summary>Somebody's face in the frame of their rarity. Who it is stands under the pointer.</summary>
internal sealed partial class FaceFrame : Control
{
    private const float Lock = .4f;

    /// <param name="isHurt">They came home with a new wound.</param>
    /// <param name="tip">None: who it is.</param>
    public FaceFrame(KitTools kit, FaceView who, float side, bool isHurt = false, Tip? tip = null)
    {
        (Size, MouseFilter) = (new(side, side), MouseFilterEnum.Pass);
        this.Tells(kit, tip ?? new Tip(Line.Of("report/who", ("who", new Somebody(who.Unit)))));
        this.Meets(kit, who.Unit, onLeft: true);
        AddChild(new RarityFace(kit, who.Look.Name, who.Star, Size) { IsHurt = isHurt });
    }

    /// <summary>A plate across the lower or upper edge of the frame.</summary>
    public void Wears(Tag plate, bool isAbove)
    {
        plate.Position = new((Size.X - plate.Size.X) / 2, isAbove ? -plate.Size.Y * .6f : Size.Y - plate.Size.Y * .45f);
        AddChild(plate);
    }

    /// <summary>The lock on whoever can't rise now.</summary>
    public void Locks(KitTools kit)
    {
        float side = Size.X * Lock;
        AddChild(new SmallDisc(side) { Position = new(Size.X - side * .62f, -side * .38f) });
        AddChild(new Icon(kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero, Position = new(Size.X - side * .44f, -side * .2f), Size = new(side * .64f, side * .64f) });
    }
}

/// <summary>A round of paper with a gilt edge, for a sign or a number.</summary>
internal sealed partial class SmallDisc : Control
{
    private readonly string? _says;

    public SmallDisc(float side, string? says = null)
    {
        (_says, Size, MouseFilter) = (says, new(side, side), MouseFilterEnum.Ignore);
        if (_says is not null) AddChild(new Words(_says, side > 52 ? TextSize.Heading : side > 42 ? TextSize.Strong : TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, Size = Size });
    }

    public override void _Draw() => Framed.Disc(this, Size / 2, Size.X / 2, Colours.Card, Colours.Ink);
}

/// <summary>Somebody who is better now, on the card of their rarity: the new level, and the skills that rose.</summary>
internal sealed partial class RiseCard : ReportPart
{
    // In the points of the small unit card, whose paper it is.
    private const float PaperWide = 108, PaperHigh = 142, SkillsAt = 116, SkillsHigh = 21, InSkills = 96;
    private const int MostSkills = 2;
    private static readonly Rect2 Portrait = new(8.5f, 6.5f, 91, 88);
    private readonly Texture2D _paper;

    public RiseCard(KitTools kit, RoseView rose, float wide) : base(kit)
    {
        float of = wide / PaperWide;
        (Size, TextureFilter, _paper) = (new(wide, HighFor(wide)), TextureFilterEnum.LinearWithMipmaps, UnitCard.PaperOf(rose.Who.Star));
        Put(new FaceBox(kit, rose.Who.Unit, rose.Who.Look), Portrait.Position.X * of, Portrait.Position.Y * of, Portrait.Size.X * of, Portrait.Size.Y * of);
        Write(rose.Who.Name, of > 1.7f ? TextSize.Heading : of > 1.3f ? TextSize.Strong : TextSize.Plain, new(7 * of, 94 * of, 94 * of, 22 * of), HorizontalAlignment.Center);
        Skills(rose, of);
        if (rose.Level is { } level) Put(new SmallDisc(34 * of, Numbers.Rounded(Amount.Of(level))), -1 * of, 66 * of, 34 * of, 34 * of);
    }

    public static float HighFor(float wide) => MathF.Round(wide * PaperHigh / PaperWide);

    public override void _Draw() => DrawTextureRect(_paper, new(Vector2.Zero, Size), false);

    private void Skills(RoseView rose, float of)
    {
        if (rose.Way is { } way)
        {
            (Key<Skill> skill, int level) = rose.Skills[0];
            string now = Numbers.Rounded(Amount.Of(level));
            TextSize small = of > 1.3f ? TextSize.Strong : TextSize.Plain;
            float side = SkillsHigh * of, digits = Words.WidthOf(now, small, Weight.Heavy), from = 7 * of + side + digits + 4 * of;
            Sign(People.Signs.Of(skill), Line.Of($"units/skills/{skill}/name"), 7 * of, SkillsAt * of, side);
            Write(now, small, new(7 * of + side + of, SkillsAt * of, digits, side));
            Put(new Ruler(Colours.Good) { Full = way }, from, (SkillsAt + SkillsHigh * .25f) * of, Size.X - 8 * of - from, side * .5f);
            return;
        }
        (string Icon, Line Name, string To)[] all = [.. rose.Skills.Take(MostSkills).Select(one => (People.Signs.Of(one.Skill), Line.Of($"units/skills/{one.Skill}/name"), Numbers.Rounded(Amount.Of(one.To))))];
        TextSize letters = of > 1.7f && all.Length == 1 ? TextSize.Heading : of > 1.3f ? TextSize.Strong : TextSize.Plain;
        float arrow = (int)letters * .6f, sign = Math.Min(SkillsHigh * of, (int)letters * 1.35f), high = SkillsHigh * of, near = 2 * of;
        float wide = arrow + near + all.Sum(one => sign + Words.WidthOf(one.To, letters, Weight.Heavy) + near);
        float left = (Size.X - Math.Min(wide, InSkills * of)) / 2, y = SkillsAt * of;
        Put(new RoseArrow(), left, y + (high - arrow * 1.15f) / 2, arrow, arrow * 1.15f);
        left += arrow + near;
        foreach ((string icon, Line name, string to) in all)
        {
            float number = Words.WidthOf(to, letters, Weight.Heavy);
            Sign(icon, name, left, y + (high - sign) / 2, sign);
            Write(to, letters, new(left + sign, y, number, high));
            left += sign + number + near;
        }
    }

    private sealed partial class RoseArrow : Control
    {
        public override void _Draw() => Arrows.Draw(this, new(Vector2.Zero, Size), Vector2.Up, Colours.Good);
    }
}
