using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What a difficulty does, written on its button (D-1103 point 4538).</summary>
internal static class DifficultyWords
{
    public static Words Of(KitTools kit, DifficultyCard card, TextSize letters)
    {
        string uses = kit.Book.Say(Line.Of("start/uses", ("share", Numbers.PartOf(card.Uses))));
        string people = card.Manpower > Amount.Zero ? "\n" + kit.Book.Say(Line.Of("start/manpower", ("more", new Word(Numbers.Change(card.Manpower))))) : "";
        return new(uses + people, letters, Weight.Bold) { Wraps = true, Align = HorizontalAlignment.Center, CustomMinimumSize = Vector2.Zero };
    }
}
