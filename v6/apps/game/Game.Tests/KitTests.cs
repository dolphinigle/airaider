using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Screens;
using Xunit;

namespace Misfits.Game.Tests;

public sealed class KitTests
{
    [Theory]
    [InlineData(920, "9")]
    [InlineData(950, "10")]
    [InlineData(40, "<1")]
    [InlineData(0, "0")]
    [InlineData(124_000, "1,240")]
    [InlineData(-300, "−3")]
    public void ANumberIsRounded(long hundredths, string reads) => Assert.Equal(reads, Numbers.Rounded(new(hundredths)));

    /// <summary>A fight writes 0 where the other screens write "&lt;1", but whoever still stands has at least 1 hit point (D-1103 point 4755).</summary>
    [Theory]
    [InlineData(0, "0", "0")]
    [InlineData(40, "0", "1")]
    [InlineData(60, "1", "1")]
    [InlineData(124_000, "1,240", "1,240")]
    public void AFightHasNoLessThanOne(long hundredths, string damage, string hp) => Assert.Equal((damage, hp), (Numbers.InFight(new(hundredths)), Numbers.HpInFight(new(hundredths))));

    [Theory]
    [InlineData(999_949, "9,999")]
    [InlineData(1_000_000, "10k")]
    [InlineData(2_095_000, "20k")]
    public void InASmallPlaceThousandsAreCountedAndNeverTooMany(long hundredths, string reads) => Assert.Equal(reads, Numbers.Short(new(hundredths)));

    [Fact]
    public void AChangeHasItsSign() => Assert.Equal(("+3", "−3", "0", "+<1"), (Numbers.Change(new(310)), Numbers.Change(new(-310)), Numbers.Change(Amount.Zero), Numbers.Change(new(20))));

    /// <summary>popups.md, "Popup or page", line by line.</summary>
    [Theory]
    [InlineData(Thing.Building, Standing.ToGoThere, Opens.Page)]
    [InlineData(Thing.Building, Standing.ToPutRight, Opens.Page)]
    [InlineData(Thing.Building, Standing.Mentioned, Opens.Popup)]
    [InlineData(Thing.Person, Standing.InItsOwnList, Opens.Page)]
    [InlineData(Thing.Person, Standing.Mentioned, Opens.Popup)]
    [InlineData(Thing.Faction, Standing.InItsOwnList, Opens.PicksIt)]
    [InlineData(Thing.Relic, Standing.InItsOwnList, Opens.PicksIt)]
    [InlineData(Thing.Item, Standing.Mentioned, Opens.Popup)]
    [InlineData(Thing.Trait, Standing.InItsOwnList, Opens.Popup)]
    [InlineData(Thing.Enemy, Standing.ToGoThere, Opens.Popup)]
    public void PopupOrPage(Thing thing, Standing standing, Opens opens) => Assert.Equal(opens, Opening.Of(thing, standing));

    [Fact]
    public void TheRightButtonOnAFaceAlwaysGoesToTheirPage() => Assert.All(Enum.GetValues<Standing>(), standing => Assert.Equal(Opens.Page, Opening.OfRightButton(Thing.Person, standing)));

    [Fact]
    public void TheMadeUpLanguageIsLongerAndKeepsNumbers()
    {
        string stretched = Phrasebook.Stretch("Week 14 begins");
        Assert.Equal("Weekbegins".Length * 3 / 2, stretched.Count(char.IsLetter));
        Assert.Contains(" 14 ", stretched, StringComparison.Ordinal);
    }

    [Theory]
    [InlineData("2027-01-10T08:05:00Z", "saves/today")]
    [InlineData("2027-01-09T23:59:00Z", "saves/yesterday")]
    [InlineData("2027-01-08T23:59:00Z", "saves/on-day")]
    [InlineData("2026-12-31T12:00:00Z", "saves/in-year")]
    public void ASaveSaysItsDay(string saved, string key) => Assert.Equal(key, SaveDate.Of(DateTimeOffset.Parse(saved, null), new At("2027-01-10T21:00:00Z")).Key);

    private sealed class At(string now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => DateTimeOffset.Parse(now, null);
        public override TimeZoneInfo LocalTimeZone => TimeZoneInfo.Utc;
    }
}
