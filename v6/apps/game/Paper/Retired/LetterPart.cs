using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People.Letters;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Paper.Retired;

/// <summary>A letter as it is read: the home of whoever wrote it, who they are now, and every word of it.</summary>
internal sealed partial class LetterPart : Control
{
    private const float Inside = 22, PictureShape = .36f, NarrowShape = .54f, NarrowFrom = 800, StampHigh = 128, StampShape = 226 / 269f, LongestLine = 980, Gap = 20;
    // The field of the stamp's frame.
    private static readonly Rect2 Field = new(32 / 226f, 32 / 269f, 162 / 226f, 203 / 269f);
    private readonly PictureBox _sheet;

    /// <param name="letter">None: its words are missing.</param>
    /// <param name="letters">How large it is written.</param>
    /// <param name="facts">What stands between who they are and their words. It is given its width and keeps its height.</param>
    public LetterPart(KitTools kit, PersonView who, NewLifeView life, LetterText? letter, float wide, TextSize letters = TextSize.Strong, Control? facts = null)
    {
        (MouseFilter, TextureFilter) = (MouseFilterEnum.Pass, TextureFilterEnum.LinearWithMipmaps);
        float edge = wide < NarrowFrom ? 36 : 54;
        _sheet = new Ground(kit);
        AddChild(_sheet);
        HomePicture home = new(kit, life) { Position = new(Inside, Inside), Size = new(wide - 2 * Inside, MathF.Round(wide * (wide < NarrowFrom ? NarrowShape : PictureShape))) };
        AddChild(home);
        float top = home.Position.Y + home.Size.Y + Gap, words = wide - 2 * edge - StampHigh;
        Put(new(who.Name, TextSize.Title, Weight.Heavy) { GivesWay = true }, edge, words, 54);
        Put(new(kit.Book.Lives(life), TextSize.Plain, Weight.Bold) { Ink = Colours.Faint, GivesWay = true }, edge, words, 32);
        Vector2 stamp = new(StampHigh * StampShape, StampHigh), at = new(wide - edge - stamp.X, home.Position.Y + home.Size.Y + Gap / 2);
        AddChild(new PictureBox(kit, "letters/postmark") { Position = at + new Vector2(-62, 34), Size = new(100, 61), Modulate = Colors.White with { A = .7f } });
        AddChild(new PictureBox(kit, "letters/stamp-frame") { Position = at, Size = stamp });
        AddChild(new PictureBox(kit, Faces.Painted(who.Look.Name, null), fills: true) { Position = at + Field.Position * stamp, Size = Field.Size * stamp });
        top = at.Y + stamp.Y + Gap;
        if (facts is not null)
        {
            (facts.Position, facts.Size) = (new(edge, top), new(wide - 2 * edge, LetterFacts.High));
            AddChild(facts);
            top += facts.Size.Y + Gap;
        }
        float line = Math.Min(LongestLine, wide - 2 * edge), left = (wide - line) / 2;
        if (letter is not null)
            foreach (string part in letter.Memories.Prepend(letter.Life).Prepend(letter.Greeting).Append(letter.Farewell))
            {
                Words says = new(part, letters) { Wraps = true };
                Put(says, left, line, says.HighAt(line));
                top += Gap;
            }
        Put(new(who.Name, TextSize.Heading, Weight.Bold) { IsSlanted = true, Align = HorizontalAlignment.Right }, left, line, 44);
        Size = new(wide, top + edge);
        _sheet.Size = Size;

        void Put(Words says, float from, float partWide, float high)
        {
            (says.Position, says.Size) = (new(from, top), new(partWide, high));
            AddChild(says);
            top += high;
        }
    }

    private sealed partial class Ground(KitTools kit) : PictureBox(kit, "letters/sheet")
    {
        public override void _Draw() => LetterPaper.Draw(this, Shown, new(Vector2.Zero, Size));
    }
}

internal static class LetterSigns
{
    /// <summary>"Shepherd · Western Kingdom"</summary>
    public static string Lives(this Phrasebook book, NewLifeView life) => book.Say(Line.Of("mail-room/lives", ("job", new Word(book.JobOf(life))), ("zone", life.Zone)));

    /// <summary>"Shepherd"</summary>
    public static string JobOf(this Phrasebook book, NewLifeView life) => book.Said(life.Job) is { Length: > 0 } job ? $"{char.ToUpperInvariant(job[0])}{job[1..]}" : "";
}
