using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What choosing a name and a flag needs, for a company that is still to begin and for one that is played.</summary>
/// <param name="Done">It flies so.</param>
internal sealed record FlagTools(KitTools Kit, Func<Reading> Reading, Action<Command> Does, Action Done)
{
    public LargeFlag Flag(float wide) => new(Kit, new("start/cloth", Kit.Tables.Read<PersonPieces>("start/pieces").Cloth, 730 / 1100f) { Flies = (-.1f, .055f, .022f) }, wide);
}

/// <summary>What the company is called, and the flag it flies: large on its pole, and beside it all it is put together from.</summary>
internal sealed partial class FlagPage : StartPage
{
    private readonly FlagTools _tools;
    private readonly WrittenName _name;
    private readonly FlagPicker _patterns, _emblems;
    private readonly FlagPots _pots;
    private readonly StepSign _smaller, _larger;
    private readonly Words _size;
    private readonly LargeFlag _flag;
    private FlagView? _shown;
    private bool _isDealt;

    public FlagPage(FlagTools tools) : base(tools.Kit, "flag-scene")
    {
        _tools = tools;
        Reading reading = tools.Reading();
        const float Flag = 600 * Unit;
        _flag = Put(tools.Flag(Flag));
        _flag.Position = At(146, 196, 0, 0).Position - _flag.Corner;
        // Without a name it keeps the one it had.
        _name = Put(new WrittenName(Naming.LongestName, TextSize.Key, says => { if (says.Trim().Length > 0) tools.Does(new NameCompany(says)); }), At(462, 48, 490, 66));
        Put(new SmallDie(Kit, Line.Of("start/another-name"), () => tools.Does(new DealCompanyName())), At(956, 50, 58, 58));

        _patterns = new(Kit, reading.PatternSheets(), isOfEmblems: false, key => Set(flag => flag with { Pattern = new(key) }));
        _emblems = new(Kit, reading.EmblemSheets(), isOfEmblems: true, key => Set(flag => flag with { Emblem = new(key) }));
        Lay(_patterns, At(902, 182, 634, 218), At(1544, 196, 44, 194));
        Lay(_emblems, At(950, 430, 578, 218), At(1538, 452, 44, 180));

        Put(new Words(Kit, Line.Of("start/emblem-size"), TextSize.Small, Weight.Bold) { IsSign = true, GivesWay = true, Align = HorizontalAlignment.Center }, At(1256, 682, 150, 28));
        _smaller = Put(new StepSign(Kit, isMore: false, Line.Of("start/smaller"), () => Resize(-1)), At(1258, 724, 42, 42));
        _size = Put(new Words("", TextSize.Strong, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center }, At(1296, 724, 70, 42));
        _larger = Put(new StepSign(Kit, isMore: true, Line.Of("start/larger"), () => Resize(1)), At(1362, 724, 42, 42));
        Put(new SmallDie(Kit, Line.Of("start/another-flag"), Deal), At(1444, 662, 136, 136));
        Put(PaintedButton.Main(Kit, Line.Of("start/fly-it"), tools.Done, TextSize.Key), At(994, 806, 500, 118));
        _pots = Put(new FlagPots(Kit, reading.FlagDyes(), (pot, colour) => Set(flag => pot switch
        {
            FlagPot.Cloth => flag with { Cloth = colour },
            FlagPot.Pattern => flag with { Second = colour },
            _ => flag with { EmblemColour = colour },
        })), At(906, 672, 360, 106));

        void Lay(FlagPicker picker, Rect2 tiles, Rect2 turns)
        {
            picker.LayOut(tiles.Size, turns.Size);
            Put(picker.Tiles, tiles);
            Put(picker.Turns, turns);
        }
    }

    protected override void Lay(NewCompanyView view) => Show(view.Company, view.Flag);

    public void Show(string company, FlagView flies)
    {
        _name.Show(company);
        if (flies == _shown) return;
        _shown = flies;
        Flag flag = _tools.Reading().CompanyFlag();
        FlagNumbers numbers = _tools.Reading().The<FlagNumbers>();
        _patterns.Show(flies, _isDealt);
        _emblems.Show(flies, _isDealt);
        _pots.Show(flag);
        _size.Text = $"{flag.Size}%";
        _smaller.WhyNot = flag.Size <= numbers.Smallest ? [Line.Of("start/least")] : [];
        _larger.WhyNot = flag.Size >= numbers.Largest ? [Line.Of("start/most")] : [];
        _flag.Show(flies);
    }

    private void Set(Func<Flag, Flag> set) => _tools.Does(new SetFlag(set(_tools.Reading().CompanyFlag())));

    private void Resize(int by)
    {
        FlagNumbers numbers = _tools.Reading().The<FlagNumbers>();
        Set(flag => flag with { Size = Math.Clamp(flag.Size + by * numbers.SizeStep, numbers.Smallest, numbers.Largest) });
    }

    private void Deal()
    {
        _isDealt = true;
        _tools.Does(new DealFlag());
        _isDealt = false;
    }
}
