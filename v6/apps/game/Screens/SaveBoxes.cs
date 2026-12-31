using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Session;

namespace Misfits.Game.Screens;

/// <summary>Save and Load: a row a save, and a question before anything is lost.</summary>
/// <param name="loads">Opens a save instead of what is open now.</param>
public sealed class SaveBoxes(KitTools kit, OpenThings open, Saves saves, Action<FoundSave> loads, TimeProvider clock)
{
    private const float RowHigh = 112, Between = 12, ListHigh = 5 * (RowHigh + Between) - Between;
    private const int LongestName = 40;
    private readonly KitTools _kit = kit;
    private readonly Saves _saves = saves;
    private readonly TimeProvider _clock = clock;

    /// <param name="isInGame">From the title screen nothing is left behind, so it asks nothing.</param>
    public void OpenLoad(bool isInGame)
    {
        CarvedBox box = Dialog.Box(_kit, Line.Of("menu/load"), DialogSize.List, About.Saves, Mood.Everyday, open.CloseTop);
        Rows list = new(this, Line.Of("menu/load"), _ => true, save => Load(save, isInGame));
        box.Inside.AddChild(list.List);
        open.Open(box, Layer.Dialog);
    }

    /// <param name="writes">Writes the game under this name.</param>
    public void OpenSave(string company, Action<string> writes)
    {
        CarvedBox box = Dialog.Box(_kit, Line.Of("menu/save"), DialogSize.List, About.Saves, Mood.Everyday, open.CloseTop);
        void Write(string name)
        {
            writes(name);
            open.CloseTop();
        }
        Rows list = new(this, Line.Of("menu/save"), about => about.Kind == SaveKind.Own && about.Company == company, save => WriteOver(save.About!, Write));

        HBoxContainer own = new();
        own.AddThemeConstantOverride("separation", 14);
        string typed = company;
        async void WriteNew()
        {
            await list.Reading;
            string title = typed.Trim();
            if (title.Length == 0) return;
            // The same name is the same save.
            if (list.All.FirstOrDefault(save => save.About!.Title == title) is { } same) WriteOver(same.About!, Write);
            else Write(title);
        }
        Field name = new(company, LongestName, now => typed = now, WriteNew);
        own.AddChild(name);
        own.AddChild(new WordButton(_kit, Line.Of("menu/save"), WriteNew, Deed.Main));
        box.Inside.AddChild(own);
        box.Inside.AddChild(list.List);
        open.Open(box, Layer.Dialog, name.Line);
    }

    private void Load(FoundSave save, bool isInGame)
    {
        if (save.About is not { } about)
            Dialog.Ask(_kit, open, new(Line.Of("saves/broken"), Line.Of("saves/broken-says"), Line.Of("saves/all-right")) { About = About.Saves }, () => { });
        else if (isInGame)
            Dialog.Ask(_kit, open, new(Line.Of("saves/load-asks"), Named("saves/load-says", about), Line.Of("menu/load")) { Stays = Line.Of("saves/back"), About = About.Saves }, () => loads(save));
        else loads(save);
    }

    private void WriteOver(AboutSave about, Action<string> write) => Dialog.Ask(_kit, open,
        new(Line.Of("saves/write-over"), Named("saves/write-over-says", about), Line.Of("saves/write-over-does")) { Stays = Line.Of("saves/back"), About = About.Saves },
        () => write(about.Title));

    private void Delete(FoundSave save, Action afterwards)
    {
        Line says = save.About is { } about ? Named("saves/delete-says", about) : Line.Of("saves/broken");
        Dialog.Ask(_kit, open, new(Line.Of("saves/delete-asks"), says, Line.Of("saves/delete-does")) { Stays = Line.Of("saves/delete-stays"), Mood = Mood.Loss, About = About.ThingDestroyed },
            () => { Saves.Delete(save); afterwards(); });
    }

    private static Line Named(string key, AboutSave about) => new(key, [new Slot("title", about.Title), new Slot("week", Amount.Of(about.Week))]);

    /// <summary>The list in both boxes: they differ in what they show and in what a row's button does.</summary>
    private sealed class Rows
    {
        private readonly SaveBoxes _of;
        private readonly Func<AboutSave, bool> _isShown;

        public Rows(SaveBoxes of, Line deed, Func<AboutSave, bool> isShown, Action<FoundSave> does)
        {
            (_of, _isShown) = (of, isShown);
            List = new(of._kit, RowHigh, () => new SaveRow(of._kit, of._clock, deed, does, save => of.Delete(save, Refresh)), (row, at) => ((SaveRow)row).Show(All[at]), Line.Of("saves/none")) { CustomMinimumSize = new(0, ListHigh) };
            Refresh();
        }

        public ScrollList List { get; }
        public IReadOnlyList<FoundSave> All { get; private set; } = [];
        /// <summary>Done when <see cref="All"/> is there.</summary>
        public Task Reading { get; private set; } = Task.CompletedTask;

        /// <summary>The folder is read beside the game: on an old hard disk it takes a while.</summary>
        private void Refresh() => Reading = Read();

        private async Task Read()
        {
            IReadOnlyList<FoundSave> found = await Task.Run(_of._saves.All);
            if (!GodotObject.IsInstanceValid(List)) return; // closed again meanwhile
            // A broken one can only be looked at in Load; there it can also be thrown away.
            All = [.. found.Where(save => save.About is { } about ? _isShown(about) : _isShown(Unknown))];
            List.Show(All.Count);
        }

        private static readonly AboutSave Unknown = new("", "", "", "", "", 0, SaveKind.Now, default);
    }
}
