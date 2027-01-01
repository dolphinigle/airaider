using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People.Memories;
using Misfits.Game.Screens;
using Misfits.Records;
using Misfits.Retirement;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The page Memories of whoever has the most of them, where Character has its right side: <c>--kit=memories</c> of the running year, <c>memories:1</c> of that one,
/// <c>memories:life</c>, <c>memories:greatest</c>, <c>memories:filter</c>, <c>memories:people</c> with that menu open, and after another colon the company (tools/saves), else "papers".
/// </summary>
internal static class MemoriesTrial
{
    private static readonly Rect2 RightSide = new(870, 80, 1010, 960);

    public static void Open(KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        Reading game = SomeCompany.Of(parts.ElementAtOrDefault(2) ?? "papers");
        kit.Book.Game = game;
        Id<Unit> who = game.Mercs().Concat(game.Thralls()).MaxBy(unit => game.MemoriesOf(unit).Count);
        MemoriesView all = game.MemoriesView(who);
        int newest = all.Years[^1];
        MemoryChoice choice = (parts.ElementAtOrDefault(1) ?? "") switch
        {
            "life" => new(MemorySpan.Life, newest, MemoryFilter.Nothing),
            "greatest" => new(MemorySpan.Greatest, newest, MemoryFilter.Nothing),
            "filter" or "people" => new(MemorySpan.Life, newest, new(From: MemoryRarity.Rare)),
            var year => new(MemorySpan.Year, int.TryParse(year, out int asked) ? asked : newest, MemoryFilter.Nothing),
        };
        MemoriesPart part = new(kit, open, new(() => game, new(ContentHere.Folder, "en", Teller.Of(ContentHere.Folder, "en")), new(ContentHere.Folder, "en"), "Fort Misfits", (_, _) => { }, _ => { }, _ => { })) { Position = RightSide.Position, Size = RightSide.Size };
        ColorRect page = new() { Color = Colours.Paper };
        page.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        page.AddChild(part);
        open.Open(page, Layer.Page);
        part.Show(who, choice);
        if (view.Contains(":people", StringComparison.Ordinal)) part.OpenPeople();
    }
}
