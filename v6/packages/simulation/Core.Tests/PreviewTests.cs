using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Core.Tests;

public sealed class PreviewTests
{
    private readonly Game _game = new();

    [Fact]
    public void APreviewIsWhatThenHappensAndLeavesTheRealValuesAlone()
    {
        _game.Must(new GiveJob(Game.Ben, Game.Kitchen));
        long before = _game.Output(Game.Kitchen);
        GameState state = _game.State;

        Tried<long> preview = _game.Reading.If(new GiveJob(Game.Ann, Game.Kitchen), after => after.Now.Get(WorkModule.View, Game.Kitchen).Output);

        int worked = _game.Reading.WorkedOut;
        Assert.Equal(before, _game.Output(Game.Kitchen));
        Assert.Equal(worked, _game.Reading.WorkedOut);
        Assert.Same(state, _game.State);
        _game.Must(new GiveJob(Game.Ann, Game.Kitchen));
        Assert.Equal(new(null, 8), preview);
        Assert.Equal(8, _game.Output(Game.Kitchen));
    }

    [Fact]
    public void APreviewOfWhatCannotBeDoneSaysWhy() =>
        Assert.Equal("work/no-skill", _game.Reading.If(new GiveJob(Game.Ann, Game.Smithy), _ => 1).Refused?.Why.Key);

    [Fact]
    public void APreviewInsideAValueIsNotMistakenForTheRealNumber()
    {
        Derived<Id<Unit>, long> inKitchen = new("in the kitchen", (reading, unit) =>
            reading.If(new GiveJob(unit, Game.Kitchen), after => after.Now.Get(WorkModule.View, Game.Kitchen).Output).Found);
        Assert.Equal(5, _game.Reading.Get(inKitchen, Game.Ann));
        _game.Must(new Hire("Eve", "cooking", 5)); // the real kitchen now makes just what the preview had said
        _game.Must(new GiveJob(new(6), Game.Kitchen));
        Assert.Equal(5, _game.Output(Game.Kitchen));
        Assert.Equal(10, _game.Reading.Get(inKitchen, Game.Ann));
    }

    [Fact]
    public void AValueMayPreviewItself()
    {
        Derived<TheGame, long>? self = null;
        self = new("units, with each that could leave", (reading, _) =>
        {
            int here = reading.Of(UnitsModule.Units).Count;
            return here == 0 ? 0 : here + reading.If(new Dismiss(reading.Of(UnitsModule.Units).Keys.First()), after => after.Now.Get(self!)).Found;
        });
        Assert.Equal(3 + 2 + 1, _game.Reading.Get(self));
    }

    [Fact]
    public void APreviewWithoutEndIsRefused()
    {
        Derived<TheGame, int>? endless = null;
        endless = new("endless", (reading, _) => reading.If(new EarnGold(1), after => after.Now.Get(endless!)).Found);
        Assert.Contains("needs its own preview", Assert.Throws<InvalidOperationException>(() => _game.Reading.Get(endless)).Message);
    }

    [Fact]
    public void NobodyMaySeeDiceBeforehand() =>
        Assert.Contains("'EndWeek' throws dice", Assert.Throws<InvalidOperationException>(() => _game.Reading.If(new EndWeek(), _ => 1)).Message);

    [Fact]
    public void TheForecastIsWhatTheWeekBringsButForWhatIsUnseen()
    {
        _game.Must(new GiveJob(Game.Ann, Game.Kitchen));
        Seq<Fact> forecast = _game.Reading.Get(WeekModule.Forecast);
        Assert.Contains(new CoverCame(1), forecast);
        Assert.Null(_game.Reading.Row(WeekModule.Covers, 1));
        Assert.Equal(forecast, _game.Must(new EndWeek()).Facts);
        Assert.True(_game.Reading.Row(WeekModule.Covers, 1)!.Behind > 0);
    }

    [Fact]
    public void WhoIsBehindACoverIsNotShownByAPreview()
    {
        Step cover = new("look", change => change.Unseen(unseen => unseen.Dice("cover", 1).Below(6)));
        Assert.Empty(_game.Reading.If([cover], after => after.Facts));
    }
}
