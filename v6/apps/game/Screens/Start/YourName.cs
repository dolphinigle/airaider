using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Units;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Screens.Start;

/// <summary>A name on a painted sheet or ribbon that is written anew where it stands.</summary>
internal sealed partial class WrittenName : LineEdit
{
    private const int Least = 22;
    private readonly int _letters;
    private bool _isWriting;

    public WrittenName(int longest, TextSize letters, Action<string> changed)
    {
        (_letters, MaxLength, Flat, CaretBlink, SelectAllOnFocus, ContextMenuEnabled, Alignment) = ((int)letters, longest, true, true, true, false, HorizontalAlignment.Center);
        Field.Dress(this, letters);
        AddThemeFontOverride("font", Type.Sign());
        TextChanged += says =>
        {
            _isWriting = true;
            changed(says);
            _isWriting = false;
            Fit();
        };
        this.LaysOut(Fit);
        foreach (string when in new[] { "focus_entered", "focus_exited", "mouse_entered", "mouse_exited" }) Connect(when, Callable.From(QueueRedraw));
    }

    /// <summary>Another name than the one written here. While it is being written, what stands there stays.</summary>
    public void Show(string name)
    {
        if (_isWriting || Text == name) return;
        Text = name;
        Fit();
    }

    /// <summary>A long name in smaller letters, as far as they can still be read.</summary>
    private void Fit()
    {
        const float Edge = 12;
        int letters = _letters;
        while (letters > Least && Type.Sign().GetStringSize(Text, fontSize: letters).X > Size.X - Edge) letters -= 2;
        AddThemeFontSizeOverride("font_size", letters);
    }

    /// <summary>That it can be written in is seen under the pointer.</summary>
    public override void _Draw()
    {
        bool isUnder = GetGlobalRect().HasPoint(GetGlobalMousePosition());
        if (HasFocus() || isUnder) DrawLine(new(0, Size.Y - 2), new(Size.X, Size.Y - 2), HasFocus() ? Colours.Focus : Colours.Low, 3);
    }
}

/// <summary>What the player's person is called, as it is written in one line.</summary>
internal static class YourName
{
    /// <summary>Without a name there is the one they had.</summary>
    public static WrittenName Field(StartTools tools, TextSize letters) =>
        new(tools.Founder.Reading.The<UnitNumbers>().LongestName + 1, letters, says => Write(tools, says));

    public static void Show(WrittenName field, Reading reading) => field.Show(Of(reading));

    public static string Of(Reading reading)
    {
        FullName name = reading.Unit(reading.You()).Name;
        return $"{name.Given} {name.Family}".Trim();
    }

    public static void Write(StartTools tools, string says)
    {
        if (Read(says) is { } name) tools.Says(was => was with { Name = name });
    }

    public static FullName? Read(string says) => says.Split((char[]?)null, 2, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries) switch
    {
        [var given, var family] => new(given, family),
        [var given] => new(given, ""),
        _ => null,
    };
}

/// <summary>Their title, their name, and a die for another name.</summary>
internal sealed partial class CalledRow : HBoxContainer
{
    private static readonly Key<OwnText> Title = new("title");
    private readonly StartTools _tools;
    private readonly Field _title, _name;

    public CalledRow(StartTools tools, float titleWide, float high)
    {
        _tools = tools;
        Reading reading = tools.Founder.Reading;
        AddThemeConstantOverride("separation", 10);
        // The scenario's title stands there pale until they write one.
        _title = new("", reading.Def(Title).Longest, says => tools.Says(was => was with { Texts = says.Trim().Length > 0 ? was.Texts.SetItem(Title, says.Trim()) : was.Texts.Remove(Title) })) { CustomMinimumSize = new(titleWide, high), SizeFlagsHorizontal = SizeFlags.Fill };
        _title.Line.PlaceholderText = tools.Kit.Book.Say(reading.WordOf(reading.Scenario().Key, Scenario.Title));
        _name = new("", reading.The<UnitNumbers>().LongestName + 1, says => YourName.Write(tools, says)) { CustomMinimumSize = new(0, high) };
        AddChild(_title);
        AddChild(_name);
        AddChild(new SmallDie(tools.Kit, Line.Of("start/another-name"), () => tools.Does(new DealYourName())) { CustomMinimumSize = new(high, high) });
    }

    public void Fill()
    {
        Reading reading = _tools.Founder.Reading;
        // While they type it is theirs: "Ada " is on the way to "Ada Ferrow".
        if (YourName.Read(_name.Line.Text) != reading.Unit(reading.You()).Name) _name.Line.Text = YourName.Of(reading);
        string title = reading.SaidOfYou().Texts.GetValueOrDefault(Title, "");
        if (_title.Line.Text.Trim() != title) _title.Line.Text = title;
    }
}
