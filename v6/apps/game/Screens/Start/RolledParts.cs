using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What they can do, the best on a gold ground. Up to four in a column; more stand in two.</summary>
internal sealed partial class RolledSkills(KitTools kit) : Control
{
    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

    public void Show(PersonView who)
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        int many = who.Skills.Count;
        bool isTwo = many > 4, isAlone = isTwo && many % 2 == 1;
        int rows = isTwo ? (many + 1) / 2 : many;
        float high = Math.Min(Size.Y / rows, 84);
        for (int at = 0; at < many; at++)
        {
            // With an odd number the main one has a row for itself.
            int place = isAlone && at > 0 ? at + 1 : at;
            bool isWide = !isTwo || (isAlone && at == 0);
            SkillSign sign = new(kit, who.Skills[at], isMain: at == 0, isWide)
            {
                Position = new(isWide || place % 2 == 0 ? 0 : Size.X / 2, (Size.Y - rows * high) / 2 + (isTwo ? place / 2 : place) * high),
                Size = new(isWide ? Size.X : Size.X / 2, high),
            };
            AddChild(sign);
        }
    }

    private sealed partial class SkillSign : Control
    {
        public SkillSign(KitTools kit, SkillView skill, bool isMain, bool isWide)
        {
            (_isMain, MouseFilter) = (isMain, MouseFilterEnum.Pass);
            Line name = Line.Of($"units/skills/{skill.Skill}/name");
            Icon icon = new(kit, Signs.Of(skill.Skill), null) { CustomMinimumSize = Vector2.Zero };
            Words words = new(kit, name, isWide ? TextSize.Plain : TextSize.Small, Weight.Heavy) { IsSign = true, GivesWay = true, Align = isWide ? HorizontalAlignment.Left : HorizontalAlignment.Center };
            StarRow stars = new(skill.Star) { IsCentred = !isWide };
            foreach (Control part in new Control[] { icon, words, stars }) AddChild(part);
            this.Tells(kit, new Tip(name));
            this.LaysOut(() =>
            {
                const float Edge = 6;
                float side = isWide ? Math.Min(Size.Y - 2 * Edge, 66) : Math.Min(Size.Y * .5f, 46), left = Edge + side + 12;
                if (isWide)
                {
                    (icon.Position, icon.Size) = (new(Edge + 4, (Size.Y - side) / 2), new(side, side));
                    (words.Position, words.Size) = (new(left, Size.Y / 2 - 28), new(Size.X - left - Edge, 28));
                    (stars.Position, stars.Size) = (new(left, Size.Y / 2), new(Size.X - left - Edge, 25));
                }
                else
                {
                    (icon.Position, icon.Size) = (new((Size.X - side) / 2, 2), new(side, side));
                    (words.Position, words.Size) = (new(2, side + 1), new(Size.X - 4, 20));
                    (stars.Position, stars.Size) = (new(0, side + 21), new(Size.X, Math.Min(17, Size.Y - side - 22)));
                }
            });
        }

        private readonly bool _isMain;

        public override void _Draw()
        {
            if (_isMain) Framed.Card(this, new(Vector2.Zero, Size), Colours.PickedCard, Colours.Picked);
        }
    }
}

/// <summary>The five attributes as short words with their numbers; that of the best skill on a gold ground.</summary>
internal sealed partial class RolledAttributes(KitTools kit) : Control
{
    public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

    public void Show(PersonView who, Key<AttributeKind> main)
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        float high = Size.Y / who.Attributes.Count;
        foreach ((int at, AttributeView attribute) in who.Attributes.Index())
            AddChild(new Row(kit, attribute, attribute.Attribute == main) { Position = new(0, at * high), Size = new(Size.X, high) });
    }

    /// <summary>"STR".</summary>
    public static Line ShortOf(Key<AttributeKind> attribute) => Line.Of($"units/attributes/{attribute}/short");

    private sealed partial class Row : Control
    {
        private readonly bool _isMain;

        public Row(KitTools kit, AttributeView attribute, bool isMain)
        {
            (_isMain, MouseFilter) = (isMain, MouseFilterEnum.Pass);
            Words name = new(kit, ShortOf(attribute.Attribute), TextSize.Heading, Weight.Heavy) { IsSign = true }, number = new(Numbers.Rounded(attribute.Born), TextSize.Heading, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Right };
            AddChild(name);
            AddChild(number);
            this.Tells(kit, new Tip(Line.Of($"units/attributes/{attribute.Attribute}/name")));
            this.LaysOut(() => (name.Position, name.Size, number.Position, number.Size) = (new(8, 0), Size - new Vector2(16, 0), new(8, 0), Size - new Vector2(16, 0)));
        }

        public override void _Draw()
        {
            if (_isMain) Framed.Card(this, new(Vector2.Zero, Size), Colours.PickedCard, Colours.Picked);
            else DrawLine(new(6, Size.Y - 1), new(Size.X - 6, Size.Y - 1), Colours.Low with { A = .5f }, 1.5f);
        }
    }
}

/// <summary>A trait on a painted ribbon; pointed at, it says what it does.</summary>
internal sealed partial class TraitRibbon : Control
{
    private readonly Icon _icon;
    private readonly Words _name;

    /// <param name="does">None: it does nothing that could be bought.</param>
    public TraitRibbon(KitTools kit, MarkView mark, Gender gender, TraitForSale? does)
    {
        (MouseFilter, TextureFilter) = (MouseFilterEnum.Pass, TextureFilterEnum.LinearWithMipmaps);
        AddChild(_icon = new(kit, Signs.Of(mark, gender), null) { CustomMinimumSize = Vector2.Zero });
        AddChild(_name = new(kit, mark.Name, TextSize.Plain, Weight.Heavy) { IsSign = true, GivesWay = true });
        this.Tells(kit, does is null ? new Tip(mark.Name) : TraitFacts.TipOf(does));
        this.LaysOut(Lay);
    }

    public override void _Draw() => DrawTextureRect(Printed.Of("company/ribbon"), new(Vector2.Zero, Size), false);

    // Sign and name together in the middle of the ribbon's straight part.
    private void Lay()
    {
        const float Sign = 36, Gap = 5;
        float room = Size.X * .72f, name = Math.Min(_name.GetMinimumSize().X is > 0 and var wants ? wants : Words.WidthOf(_name.Text, TextSize.Plain, Weight.Heavy, isSign: true), room - Sign - Gap);
        float left = (Size.X - Sign - Gap - name) / 2, middle = Size.Y * .47f;
        (_icon.Position, _icon.Size) = (new(left, middle - Sign / 2), new(Sign, Sign));
        (_name.Position, _name.Size) = (new(left + Sign + Gap, middle - 20), new(name, 40));
    }
}

/// <summary>What a trait does, in short.</summary>
internal static class TraitFacts
{
    /// <summary>Everything it does.</summary>
    public static Tip TipOf(TraitForSale trait) => new(trait.Mark.Name, trait.Flavor) { Rows = trait.Does.Concat(trait.Besides).Select(Asked.FactRow.TipOf).ToSeq() };

    /// <summary>"+1 INT": the number, and the short word of an attribute or the whole name of anything else.</summary>
    public static (string Says, Color Ink) Short(KitTools kit, FactView fact)
    {
        string number = fact.Number is { } much ? Asked.FactRow.SaidOf(much) : "", name = kit.Book.Say(fact.Is is Topic.OfAttribute of ? RolledAttributes.ShortOf(of.Attribute) : fact.Name);
        return ($"{number} {name}".Trim(), fact.Feel == Feel.Bad ? Colours.Bad : Colours.High);
    }
}

/// <summary>Some sentences in a place of fixed size: the letters get smaller until all of them are in.</summary>
internal sealed partial class LongText : Control
{
    private const float Least = .78f;
    private readonly Words _text;

    public LongText(string says, TextSize letters)
    {
        (MouseFilter, ClipContents) = (MouseFilterEnum.Ignore, true);
        AddChild(_text = new(says, letters) { Wraps = true, CustomMinimumSize = Vector2.Zero });
    }

    public void Fit()
    {
        float small = 1;
        while (small > Least && _text.HighAt(Size.X / small) * small > Size.Y) small -= .04f;
        (_text.Scale, _text.Size) = (new(small, small), Size / small);
    }
}
