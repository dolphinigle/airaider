using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Report;

/// <summary>The left column, where everything has its fixed place: the week's gold, Prestige, Morale and Terror, and who holds the thralls.</summary>
internal sealed partial class ReportLeft : ReportPart
{
    public const float Wide = 430;
    private const float GoldRows = 164, GoldEnds = 356, RowMost = 46, Coins = 392, PrestigeAt = 436, Castle = 696, SpiritsAt = 744, HoldAt = 950, Between = 26, Tavern = 1052;
    private static readonly Color Deeds = Colours.Good, Losses = Colours.Bad, Morale = Colours.Picked, Terror = Colours.Bad;

    public ReportLeft(KitTools kit, WeekReportView report) : base(kit)
    {
        Title(report.Week);
        Gold(report.Gold);
        Divider("divider-coins", Coins);
        Prestige(report.Prestige);
        Divider("divider-castle", Castle);
        if (report is { Morale: { } morale, Terror: { } terror })
        {
            float half = (Wide - Between) / 2;
            Spirits(morale, "morale", Line.Of("fort-page/bar/morale"), Morale, 0, half);
            Spirits(terror, "terror", Line.Of("fort-page/bar/terror"), Terror, half + Between, half);
        }
        else if (report.Morale is { } ofMercs) Spirits(ofMercs, "morale", Line.Of("fort-page/bar/morale"), Morale, 0, Wide);
        else if (report.Terror is { } ofThralls) Spirits(ofThralls, "terror", Line.Of("fort-page/bar/terror"), Terror, 0, Wide);
        if (report.Hold is { } hold) Hold(hold);
        else Scene("scene-tavern", Tavern);
    }

    /// <summary>"Week 25" in a scribe's letters. The digits stand on the line of the word, as high as its k.</summary>
    private void Title(int week)
    {
        const float High = 84, Line = .966f, Digit = .78f, Near = 12, Top = 14;
        Texture2D word = Printed.Of("scribe-week");
        float left = High * word.GetWidth() / word.GetHeight();
        Put(new PrintedBox("scribe-week", High), 0, Top, left, High);
        left += Near;
        foreach (char digit in Numbers.Rounded(Amount.Of(week)).Where(char.IsDigit))
        {
            Texture2D drawn = Printed.Of($"scribe-{digit}");
            float high = High * Digit, wide = high * drawn.GetWidth() / drawn.GetHeight();
            Put(new PrintedBox($"scribe-{digit}", high), left, Top + High * Line - high, wide, high);
            left += wide + 2;
        }
    }

    private void Gold(GoldOfWeek gold)
    {
        Sign(Signs.Numbers + "gold", Line.Of("fort-page/bar/gold"), 0, 98, 62);
        Write(Numbers.Change(gold.Change), TextSize.Key, new(74, 96, 220, 66), ink: gold.Change < Amount.Zero ? Colours.Bad : Colours.Good);
        Write(Numbers.Rounded(gold.Held), TextSize.Heading, new(Wide - 150, 98, 150, 62), HorizontalAlignment.Right);
        if (gold.Rows.Count == 0) return;
        // Most weeks have four of them or fewer.
        float high = Math.Min(RowMost, (GoldEnds - GoldRows) / gold.Rows.Count), sign = high - 4, numbers = gold.Rows.Max(row => Words.WidthOf(Numbers.Rounded(Whole(row.HowMuch)), TextSize.Strong, Weight.Heavy));
        Amount most = gold.Rows.Max(row => Whole(row.HowMuch));
        foreach ((int i, (GoldBy by, Amount much)) in gold.Rows.AsEnumerable().Index())
        {
            float y = GoldRows + i * high, room = Wide - sign - numbers - 26;
            (string icon, Line says) = LookOf(by);
            Sign(icon, says, 0, y + 2, sign);
            Put(new Ruler(much < Amount.Zero ? Losses : Deeds) { Full = Share.All }, sign + 12, y + high * .2f, Math.Max(8, room * Shared(Whole(much), most)), high * .6f);
            Write(Numbers.Rounded(Whole(much)), TextSize.Strong, new(Wide - numbers, y, numbers, high), HorizontalAlignment.Right);
        }
    }

    private void Prestige(PrestigeOfWeek prestige)
    {
        Sign(Signs.Numbers + "prestige", Line.Of("report/prestige"), 0, PrestigeAt, 54);
        OutOf(prestige.Held, prestige.Next, TextSize.Title, TextSize.Strong, 64, PrestigeAt, 54);
        Change(prestige.Change, TextSize.Strong, Wide, PrestigeAt, 54);
        float y = PrestigeAt + 64;
        if (prestige.Next is { } next)
        {
            string weeks = prestige.Weeks is { } left ? Numbers.Rounded(Amount.Of(left)) : "–";
            Put(new Ruler(Colours.Prestige) { Full = PartOf(prestige.Held, next) }, 0, y + 7, Wide - 156, 28);
            Sign(Signs.Numbers + "next-prize", Line.Of("report/next-prize"), Wide - 146, y, 42);
            Sign("time/weeks-left", Line.Of("report/weeks-to-prize"), Wide - 94, y, 42);
            Write(weeks, TextSize.Strong, new(Wide - 50, y, 50, 42));
        }
        else Put(new Ruler(Colours.Prestige) { Full = Share.All }, 0, y + 7, Wide, 28);
        Put(new WeekGraph(prestige.Before, Colours.Prestige), 0, y + 50, Wide, 84);
    }

    /// <summary>The average, what the next level asks, and the last ten weeks; narrow where Morale and Terror share the place.</summary>
    private void Spirits(SpiritsOfWeek spirits, string icon, Line name, Color ink, float x, float wide)
    {
        bool isNarrow = wide < Wide;
        Sign(Signs.Numbers + icon, name, x, SpiritsAt, isNarrow ? 44 : 54);
        OutOf(spirits.Now, spirits.Needed, isNarrow ? TextSize.Heading : TextSize.Title, isNarrow ? TextSize.Small : TextSize.Strong, x + (isNarrow ? 50 : 64), SpiritsAt, isNarrow ? 44 : 54);
        if (!isNarrow) Change(spirits.Change, TextSize.Strong, x + wide, SpiritsAt, 54);
        float y = SpiritsAt + (isNarrow ? 54 : 64), ruler = wide;
        if (spirits.Level is { } level)
        {
            Tag next = new(Kit.Book.Say(Line.Of("report/level", ("level", Amount.Of(level)))), Colours.Card, Colours.Ink);
            ruler -= next.Size.X + 8;
            Put(next, x + ruler + 8, y, next.Size.X, next.Size.Y);
        }
        Put(new Ruler(ink) { Full = spirits.Needed is { } needed ? PartOf(spirits.Now, needed) : Share.All }, x, y + 1, ruler, 26);
        y += 38;
        float graph = isNarrow ? HoldAt - y - 30 : 84;
        if (isNarrow)
        {
            ChangeMark change = new(spirits.Change, TextSize.Plain);
            if (spirits.Change != Amount.Zero) Put(change, x, y, change.Wide, 26);
            y += 24;
        }
        Put(new WeekGraph(spirits.Before, ink), x, y, wide, graph);
    }

    private void Hold(HoldOfWeek hold)
    {
        Amount most = hold.Control > hold.Defiance ? hold.Control : hold.Defiance;
        Row("control", Line.Of("report/control"), hold.Control, hold.ControlChange, Deeds, HoldAt, isMoreGood: true);
        Row("defiance", Line.Of("report/defiance"), hold.Defiance, hold.DefianceChange, Colours.Low, HoldAt + 50, isMoreGood: false);

        void Row(string icon, Line name, Amount much, Amount change, Color ink, float y, bool isMoreGood)
        {
            Sign(Signs.Numbers + icon, name, 0, y, 44);
            Put(new Ruler(ink) { Full = PartOf(much, most) }, 56, y + 9, Wide - 56 - 150, 26);
            Write(Numbers.Rounded(much), TextSize.Strong, new(Wide - 142, y, 68, 44), HorizontalAlignment.Right);
            Change(change, TextSize.Plain, Wide, y, 44, isMoreGood);
        }
    }

    private void Divider(string name, float middle) => Put(new InkPiece(name), 0, middle - InkPiece.HighAt(name, Wide) / 2, Wide, InkPiece.HighAt(name, Wide));

    private void Scene(string name, float ends) => Put(new InkPiece(name), 15, ends - InkPiece.HighAt(name, Wide - 30), Wide - 30, InkPiece.HighAt(name, Wide - 30));

    private static (string Icon, Line Says) LookOf(GoldBy by) => by switch
    {
        GoldBy.Quests => (Signs.Numbers + "income", Line.Of("report/gold/quests")),
        GoldBy.Sales => (Signs.Skills + "negotiation", Line.Of("report/gold/sales")),
        GoldBy.Wages => (Signs.Numbers + "wages", Line.Of("report/gold/wages")),
        GoldBy.Treatment => (Signs.Numbers + "healing-fee", Line.Of("report/gold/treatment")),
        GoldBy.Building => ("menus-and-layers/build", Line.Of("report/gold/building")),
        _ => ("paper-and-events/story", Line.Of("report/gold/rest")),
    };

    private static Amount Whole(Amount much) => much < Amount.Zero ? Amount.Zero - much : much;
    private static float Shared(Amount of, Amount most) => (float)of.Hundredths / most.Hundredths;
}
