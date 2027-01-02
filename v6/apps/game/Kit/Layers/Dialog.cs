using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

/// <summary>What the box is about decides its carving (point 3102).</summary>
public enum About { PersonOrName, Hiring, ThingDestroyed, Saves, Options, Menu }

/// <summary>The colour of its strips (points 3100, 3102): lost for good, think twice, everyday.</summary>
public enum Mood { Loss, ThinkTwice, Everyday }

public enum DialogSize { Menu = 560, Question = 800, List = 1080 }

/// <summary>A question before something that can't be undone. Both answers name the deed; with one answer only it just tells something.</summary>
public sealed record Question(Line Title, Line Says, Line Does)
{
    public Line? Stays { get; init; }
    public Mood Mood { get; init; } = Mood.ThinkTwice;
    public About About { get; init; } = About.Menu;
    /// <summary>What it is about: a face, a building, the fort of a save.</summary>
    public Control? Picture { get; init; }
    /// <summary>A question mark in its corner: what it says, and what it opens.</summary>
    public (Line Name, Action Opens)? Explains { get; init; }
}

/// <summary>The one small box that opens over a screen (point 3104): a question, a list, a name, settings.</summary>
public static class Dialog
{
    private const int Top = 30, Bottom = 34, PictureSize = 170, LeastHigh = 90;

    /// <param name="closes">Gives it a cross.</param>
    public static CarvedBox Box(KitTools kit, Line title, DialogSize size, About about, Mood mood, Action? closes)
    {
        CarvedBox box = new(kit, (float)size, new($"carvings/dialogs/{FileOf(about)}", (int)mood, 3), Top, Bottom);
        box.Inside.AddThemeConstantOverride("separation", 22);
        MarginContainer room = new(); // so that a long title doesn't run under the cross
        foreach (string side in new[] { "margin_left", "margin_right" }) room.AddThemeConstantOverride(side, 44);
        room.AddChild(new Words(kit, title, TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true });
        box.Inside.AddChild(room);
        if (closes is not null) box.AddCorner(new(kit, "cross", Line.Of("kit/close"), closes), isLeft: false);
        return box;
    }

    /// <summary>Puts the question on top of all that is open. Escape and Enter are the harmless answer.</summary>
    public static void Ask(KitTools kit, OpenThings open, Question question, Action does)
    {
        CarvedBox box = Box(kit, question.Title, DialogSize.Question, question.About, question.Mood, null);
        if (question.Explains is var (name, opens)) box.AddCorner(SignButton.Explaining(kit, name, opens), isLeft: false);
        HBoxContainer middle = new() { CustomMinimumSize = new(0, question.Picture is null ? LeastHigh : PictureSize) };
        middle.AddThemeConstantOverride("separation", 30);
        if (question.Picture is { } picture)
        {
            picture.CustomMinimumSize = new(PictureSize, PictureSize);
            middle.AddChild(picture);
        }
        middle.AddChild(new Words(kit, question.Says, TextSize.Strong)
        {
            Wraps = true,
            Align = question.Picture is null ? HorizontalAlignment.Center : HorizontalAlignment.Left,
            SizeFlagsHorizontal = Control.SizeFlags.ExpandFill,
            SizeFlagsVertical = Control.SizeFlags.ShrinkCenter,
        });
        box.Inside.AddChild(middle);

        HBoxContainer answers = new() { Alignment = BoxContainer.AlignmentMode.Center };
        answers.AddThemeConstantOverride("separation", 18);
        WordButton deed = new(kit, question.Does, () => { open.CloseTop(); does(); }, question.Mood == Mood.Loss ? Deed.Loss : Deed.Main) { SizeFlagsHorizontal = Control.SizeFlags.ShrinkCenter };
        Control first = deed;
        if (question.Stays is { } stays) answers.AddChild(first = new WordButton(kit, stays, open.CloseTop));
        answers.AddChild(deed);
        foreach (WordButton answer in answers.GetChildren().Cast<WordButton>()) answer.CustomMinimumSize = answer.CustomMinimumSize.Max(new Vector2(230, 0));
        box.Inside.AddChild(answers);
        open.Open(box, Layer.Dialog, first);
    }

    private static string FileOf(About about) => about switch
    {
        About.PersonOrName => "criers",
        About.Hiring => "trumpets",
        About.ThingDestroyed => "dragon",
        About.Saves => "magpies",
        About.Options => "hands",
        _ => "leaves",
    };
}
