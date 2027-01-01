using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>Under somebody who has just been uncovered: their name, their stars and what they can do.</summary>
internal sealed partial class SmallPlate : DarkCard
{
    public static readonly Vector2 Room = new(352, 152);

    public SmallPlate(KitTools kit, PersonView who) : base(kit, who.Star, Room)
    {
        Named(who.Name, who.Star);
        float wide = (Room.X - 32) / Math.Max(1, who.Skills.Count);
        foreach ((int at, SkillView skill) in who.Skills.Index())
        {
            Sign(Signs.Of(skill.Skill), new(16 + at * wide + (wide - 50) / 2, 62, 50, 50));
            Ink.Stars(new Rect2(16 + at * wide, 117, wide, 19), skill.Star);
        }
    }

    public SmallPlate(KitTools kit, RelicRevealed relic) : base(kit, relic.Star, Room)
    {
        Named(Say(relic.Name), relic.Star);
        Bonuses(relic.Does, new(24, 66, Room.X - 48, 70), relic.Does.Count > 2 ? 38 : 35);
    }

    private void Named(string name, Star star)
    {
        const float High = 30, Gap = 14;
        float stars = Stars.Wide(star, High), most = Room.X - 36 - Gap - stars, letters = Math.Min(most, Words(name) * 34 / (float)TextSize.Heading), from = (Room.X - letters - Gap - stars) / 2;
        float came = Ink.Text(name, new(from, 12, letters + 1, 44), 34, Colours.OnDark);
        Ink.Stars(new Vector2(from + came + Gap, 18), High, star);

        static float Words(string text) => Kit.Pieces.Words.WidthOf(text, TextSize.Heading, Weight.Heavy);
    }
}

/// <summary>At the end, under each of them: all that one would like to know at once. Nothing is decided here.</summary>
internal sealed partial class EndCard : DarkCard
{
    public static readonly Vector2 Room = new(362, 468);
    private const float Edge = 16, Inside = 362 - 2 * Edge;

    public EndCard(KitTools kit, PersonRevealed of) : base(kit, of.Who.Star, Room)
    {
        PersonView who = of.Who;
        Ink.Text(who.Name, new(Edge, 10, Inside, 46), 38, Colours.OnDark, align: HorizontalAlignment.Center);
        Sign(Signs.Is + (who.Standing == Units.Standing.Captive ? "captive" : "merc"), new(Edge, 58, 40, 40));
        Ink.Stars(new Rect2(Edge + 44, 63, Inside - 132, 30), who.Star);
        Sign(Signs.Of(who.People), new(Edge + Inside - 84, 58, 40, 40));
        Sign(Signs.Of(who.Gender), new(Edge + Inside - 40, 58, 40, 40));
        float high = who.Skills.Count > 4 ? 34 : 39, skills = who.Skills.Count * (high + 5), from = 382 - skills;
        Marks(who, new(Edge, 104, Inside, from - 112), 31);
        foreach ((int at, SkillView skill) in who.Skills.Index()) Skill(skill, new(Edge, from + at * (high + 5), Inside, high), isMain: at == 0);
        Attributes(of, new(Edge, 386, Inside, 70), isTall: true);
    }

    public EndCard(KitTools kit, RelicRevealed relic) : base(kit, relic.Star, Room with { Y = 300 })
    {
        Ink.Text(Say(relic.Name), new(Edge, 14, Inside, 46), 34, Colours.OnDark, align: HorizontalAlignment.Center);
        Ink.Stars(new Rect2(Edge, 66, Inside, 32), relic.Star);
        Bonuses(relic.Does, new(Edge + 8, 122, Inside - 16, 164), 52);
    }
}

/// <summary>Beside the splash of somebody rare: everything of them.</summary>
internal sealed partial class GrandCard : DarkCard
{
    private const float Edge = 28;

    public GrandCard(KitTools kit, PersonRevealed of, Vector2 size) : base(kit, of.Who.Star, size)
    {
        PersonView who = of.Who;
        float inside = size.X - 2 * Edge, stars = Stars.Wide(who.Star, 42);
        Sign(Signs.Is + (who.Standing == Units.Standing.Captive ? "captive" : "merc"), new(Edge, 20, 70, 70));
        float name = Ink.Text(who.Name, new(Edge + 86, 18, inside - 86 - stars - 170, 74), 58, Colours.OnDark);
        Ink.Stars(new Vector2(Edge + 86 + name + 20, 34), 42, who.Star);
        Sign(Signs.Of(who.People), new(Edge + inside - 132, 24, 62, 62));
        Sign(Signs.Of(who.Gender), new(Edge + inside - 62, 24, 62, 62));
        const float High = 64, Gap = 10;
        int rows = (who.Skills.Count + 1) / 2;
        float skills = size.Y - 92 - rows * (High + Gap);
        Marks(who, new(Edge, 98, inside, skills - 108), 42);
        foreach ((int at, SkillView skill) in who.Skills.Index())
            Skill(skill, new(Edge + at % 2 * (inside + Gap) / 2, skills + at / 2 * (High + Gap), (inside - Gap) / 2, High), isMain: at == 0);
        Attributes(of, new(Edge, size.Y - 84, inside, 62), isTall: false);
    }

    public GrandCard(KitTools kit, RelicRevealed relic, Vector2 size) : base(kit, relic.Star, size)
    {
        float inside = size.X - 2 * Edge;
        Ink.Text(Say(relic.Name), new(Edge, 20, inside, 76), 56, Colours.OnDark, align: HorizontalAlignment.Center);
        Ink.Stars(new Rect2(Edge, 104, inside, 50), relic.Star);
        bool isRow = relic.Does.Count <= 2;
        Bonuses(relic.Does, new(Edge, 176, inside, isRow ? 70 : size.Y - 196), isRow ? 71 : (size.Y - 196) / relic.Does.Count);
    }
}
