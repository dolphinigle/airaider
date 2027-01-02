using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Sound;

namespace Misfits.Game.Screens.Options;

/// <summary>The credits: who made the music, the sounds, the fonts and the engine, each with its page on the web and, where the licence asks for it, its whole text.</summary>
internal sealed partial class CreditsBox(KitTools kit, OpenThings open, Func<IReadOnlyList<Recording>> music)
{
    private const float RowHigh = 62, ListHigh = 620;

    public void Open()
    {
        CarvedBox box = Dialog.Box(kit, Line.Of("options/credits"), DialogSize.List, About.Options, Mood.Everyday, open.CloseTop);
        // A part's name is a row like the others, so that the list stays one.
        List<(string Part, Credit? Credit)> rows = [.. Credits.Of(music()).SelectMany(part => part.Select(credit => (part.Key, (Credit?)credit)).Prepend((part.Key, null)))];
        ScrollList list = new(kit, RowHigh, () => new CreditRow(kit, credit => OS.ShellOpen(credit.Source), Read), (row, at) => ((CreditRow)row).Show(rows[at].Part, rows[at].Credit), Line.Of("options/credits")) { Gap = 0, CustomMinimumSize = new(0, ListHigh) };
        list.Show(rows.Count);
        box.Inside.AddChild(new Words(kit, Line.Of("options/credits-about"), TextSize.Small) { Wraps = true, Align = HorizontalAlignment.Center, Ink = Colours.Faint });
        box.Inside.AddChild(list);
        open.Open(box, Layer.Dialog, list);
    }

    private void Read(Credit credit)
    {
        CarvedBox box = Dialog.Box(kit, Line.Of("kit/name", ("name", credit.Name)), DialogSize.List, About.Options, Mood.Everyday, open.CloseTop);
        LongSheet sheet = new() { CustomMinimumSize = new(0, ListHigh), SizeFlagsHorizontal = Control.SizeFlags.ExpandFill };
        box.Inside.AddChild(sheet);
        open.Open(box, Layer.Dialog, sheet);
        // Only now it is known how wide it is.
        Callable.From(() => sheet.Show(Credits.LicenceOf(credit).Select(paragraph => Paragraph(paragraph, LongSheet.WideIn(sheet.Size.X))))).CallDeferred();
    }

    private static RichTextLabel Paragraph(string says, float wide)
    {
        const int Letters = (int)TextSize.Small, Between = 12;
        Font font = Kit.Type.Of(Weight.Plain);
        RichTextLabel label = new() { Text = says, MouseFilter = Control.MouseFilterEnum.Ignore, ScrollActive = false, Size = new(wide, font.GetMultilineStringSize(says, width: wide, fontSize: Letters).Y + Between) };
        label.AddThemeFontOverride("normal_font", font);
        label.AddThemeFontSizeOverride("normal_font_size", Letters);
        label.AddThemeColorOverride("default_color", Colours.Ink);
        return label;
    }

    /// <summary>The name of a part, or something in it: what, by whom, under which licence, and its buttons.</summary>
    private sealed partial class CreditRow : Control
    {
        private const float ButtonWide = 156, Gap = 10, FromRail = 14;
        private readonly KitTools _kit;
        private readonly Words _part = new("", TextSize.Heading, Weight.Heavy) { IsSign = true }, _name = new("", TextSize.Plain, Weight.Bold) { GivesWay = true }, _by = new("", TextSize.Small) { Ink = Colours.Faint, GivesWay = true };
        private readonly WordButton _reads, _leads;
        private Credit? _credit;

        public CreditRow(KitTools kit, Action<Credit> leads, Action<Credit> reads)
        {
            _kit = kit;
            _reads = new(kit, Line.Of("options/licence"), () => reads(_credit!), Deed.Plain, ButtonSize.Small);
            _leads = new(kit, Line.Of("options/web-page"), () => leads(_credit!), Deed.Plain, ButtonSize.Small);
            foreach (Control part in new Control[] { _part, _name, _by, _reads, _leads }) AddChild(part);
            Resized += Lay;
        }

        public void Show(string part, Credit? credit)
        {
            _credit = credit;
            _part.Text = credit is null ? _kit.Book.Say(Credits.NameOf(part)) : "";
            (_name.Text, _by.Text) = (credit?.Name ?? "", credit is null ? "" : string.Join(" · ", new[] { credit.By, credit.Licence }.Where(says => says != "")));
            (_reads.Visible, _leads.Visible) = (credit?.Text is not null, credit is not null);
            QueueRedraw();
        }

        public override void _Draw() => DrawRect(new(0, Size.Y - 1, Size.X, 1), Colours.Low with { A = .4f });

        private void Lay()
        {
            float words = Size.X - FromRail - 2 * (ButtonWide + Gap), top = (Size.Y - (int)ButtonSize.Small) / 2;
            (_part.Position, _part.Size) = (new(0, 12), new(Size.X, 44));
            (_name.Position, _name.Size) = (new(0, 4), new(words, 30));
            (_by.Position, _by.Size) = (new(0, 33), new(words, 24));
            (_reads.Position, _reads.Size) = (new(words + Gap, top), new(ButtonWide, (int)ButtonSize.Small));
            (_leads.Position, _leads.Size) = (new(words + ButtonWide + 2 * Gap, top), new(ButtonWide, (int)ButtonSize.Small));
        }
    }
}
