using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.People.Relics;
using Misfits.Views;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>The black card one can see through, in the light of a rarity, that says who or what was under a cover. The dark hall is seen behind it.</summary>
internal abstract partial class DarkCard : Control
{
    private static readonly Color Ground = new(.08f, .055f, .05f, .94f), Well = new(.04f, .027f, .02f, .55f), Line = new(.65f, .5f, .25f, .55f), MainLine = new("#f0b94a"), MainGround = new(.42f, .28f, .08f, .69f);
    private readonly KitTools _kit;
    private readonly StyleBoxFlat _paper;

    protected DarkCard(KitTools kit, Star star, Vector2 size)
    {
        (_kit, Size, CustomMinimumSize, PivotOffset, MouseFilter) = (kit, size, size, size / 2, MouseFilterEnum.Ignore);
        Color light = Playback.RarityRim.Light(Math.Max(1, star.Whole));
        _paper = new() { BgColor = Ground, BorderColor = light, AntiAliasing = true, ShadowColor = light with { A = .45f }, ShadowSize = 16 };
        _paper.SetBorderWidthAll(5);
        _paper.SetCornerRadiusAll(16);
        AddChild(Ink);
    }

    protected Printing Ink { get; } = new();

    public override void _Draw() => DrawStyleBox(_paper, new(Vector2.Zero, Size));

    protected string Say(Line line) => _kit.Book.Say(line);

    /// <param name="key">"skills-and-attributes/melee".</param>
    protected void Sign(string key, Rect2 where, Topic? thing = null) => AddChild(new Icon(_kit, key, null) { Is = thing, CustomMinimumSize = Vector2.Zero, Position = where.Position, Size = where.Size });

    /// <summary>A well for one fact; the one that counts most is lit gold.</summary>
    protected void Hole(Rect2 where, bool isMain) => Ink.Frame(where, isMain ? MainGround : Well, isMain ? MainLine : Line, isMain ? 3 : 2, 10);

    /// <summary>What they are, each with its word, in rows in the middle of a place.</summary>
    /// <param name="high">As high as each is when all of them have room.</param>
    protected void Marks(PersonView who, Rect2 where, float high)
    {
        const float Gap = 7;
        for (; ; high -= 2)
        {
            int size = (int)(high * .62f);
            List<List<(MarkView Mark, float Wide)>> rows = [[]];
            foreach (MarkView mark in who.Marks)
            {
                float wide = high + Words.WidthOf(Say(mark.Name), TextSize.Plain, Weight.Bold) * size / (float)TextSize.Plain + 14;
                if (rows[^1].Count > 0 && rows[^1].Sum(one => one.Wide + Gap) + wide > where.Size.X) rows.Add([]);
                rows[^1].Add((mark, wide));
            }
            if (rows.Count * (high + Gap) - Gap > where.Size.Y && high > 20) continue;
            float y = where.Position.Y + (where.Size.Y - rows.Count * (high + Gap) + Gap) / 2;
            foreach (List<(MarkView Mark, float Wide)> row in rows)
            {
                float x = where.Position.X + (where.Size.X - row.Sum(one => one.Wide + Gap) + Gap) / 2;
                foreach ((MarkView mark, float wide) in row)
                {
                    Hole(new(x, y, wide, high), isMain: false);
                    Sign(Signs.Of(mark, who.Gender), new(x + 4, y + 2, high - 4, high - 4), new Topic.OfMark(mark.Kind, mark.Key, who.Gender));
                    Ink.Text(Say(mark.Name), new(x + high + 3, y, wide - high - 6, high), size, Colours.OnDark, Weight.Bold);
                    x += wide + Gap;
                }
                y += high + Gap;
            }
            return;
        }
    }

    /// <summary>A skill in its well: its sign, its name and its stars.</summary>
    protected void Skill(SkillView of, Rect2 where, bool isMain)
    {
        float high = where.Size.Y, stars = high * .42f, wide = Stars.Wide(of.Star, stars);
        Hole(where, isMain);
        Sign(Signs.Of(of.Skill), new(where.Position.X + 7, where.Position.Y + 5, high - 10, high - 10));
        Ink.Text(Say(Core.Line.Of($"units/skills/{of.Skill}/name")), new(where.Position.X + high + 6, where.Position.Y, where.Size.X - high - wide - 28, high), (int)(high * .5f), Colours.OnDark, Weight.Bold);
        Ink.Stars(new(where.End.X - wide - 12, where.Position.Y + (high - stars) / 2), stars, of.Star);
    }

    /// <summary>The five in a row, what the main skill works from lit gold.</summary>
    protected void Attributes(PersonRevealed of, Rect2 where, bool isTall)
    {
        float wide = where.Size.X / of.Who.Attributes.Count, high = where.Size.Y;
        foreach ((int at, AttributeView attribute) in of.Who.Attributes.Index())
        {
            Rect2 own = new(where.Position.X + at * wide + 2, where.Position.Y, wide - 4, high);
            if (attribute.Attribute == of.WorksFrom) Hole(own, isMain: true);
            string number = Numbers.Rounded(attribute.Now);
            float sign = isTall ? high * .56f : high - 12;
            if (isTall)
            {
                Sign(Signs.Of(attribute.Attribute), new(own.Position.X + (own.Size.X - sign) / 2, own.Position.Y + 3, sign, sign));
                Ink.Text(number, new(own.Position.X, own.Position.Y + sign, own.Size.X, high - sign - 2), (int)(high * .34f), Colours.OnDark, align: HorizontalAlignment.Center);
                continue;
            }
            float letters = Words.WidthOf(number, TextSize.Heading, Weight.Heavy), from = own.Position.X + (own.Size.X - sign - 8 - letters) / 2;
            Sign(Signs.Of(attribute.Attribute), new(from, own.Position.Y + 6, sign, sign));
            Ink.Text(number, new(from + sign + 8, own.Position.Y, letters + 4, high), (int)TextSize.Heading, Colours.OnDark);
        }
    }

    /// <summary>What a relic does for who carries it, one under the other or side by side.</summary>
    protected void Bonuses(Seq<EffectView> does, Rect2 where, float high)
    {
        const float Gap = 10;
        bool isList = where.Size.Y >= does.Count * high;
        float wide = isList ? where.Size.X : where.Size.X / does.Count;
        int size = (int)(high * .5f);
        foreach ((int at, EffectView effect) in does.Index())
        {
            string name = Say(effect.Name), much = RelicSigns.Says(effect.Plus, effect.Share);
            float number = At(much, Weight.Heavy) + 4, most = wide - high - number - 2 * Gap, letters = Math.Min(most, At(name, Weight.Bold));
            Vector2 from = where.Position + (isList ? new(0, at * high) : new Vector2(at * wide + Math.Max(0, (most - letters) / 2), 0));
            Sign(RelicSigns.Of(effect.What), new(from + new Vector2(0, 3), high - 6, high - 6));
            Ink.Text(name, new(from.X + high + Gap, from.Y, letters + 1, high), size, Colours.OnDark, Weight.Bold);
            Ink.Text(much, new(isList ? from.X + wide - number : from.X + high + letters + 2 * Gap, from.Y, number, high), size, Gives);
        }

        float At(string text, Weight weight) => Words.WidthOf(text, TextSize.Heading, weight) * size / (float)TextSize.Heading;
    }

    private static readonly Color Gives = new("#9be287");
}
