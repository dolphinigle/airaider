using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Factions;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Records.Tests;

/// <summary>What the newspaper and the calendar know of the weeks to come.</summary>
public sealed class ComingUpTests
{
    private readonly TestGame _game = New();

    [Fact]
    public void TheNextSeasonIsSeenAsSoonAsItIsNearEnough()
    {
        int first = _game.Now.Next(new("summer"), _game.Now.Week()).In;
        Assert.Equal(new SeasonBegins(first, new("summer")), Assert.Single(_game.Now.ComingUp(first)));
        Assert.Empty(_game.Now.ComingUp(first - 1));
        // All that are left of the year and the spring after it.
        Assert.Equal(4, _game.Now.ComingUp(_game.Now.WeeksInYear()).OfType<SeasonBegins>().Count());
    }

    [Fact]
    public void RaidersStrikeAsTheirLastWeekEndsAndStandFirst()
    {
        _game.IsKnown(prestige: 84);
        do
        {
            _game.NextWeek();
            _game.Do(EventsModule.ThreatsCome);
        }
        while (!_game.Now.Board().Any(card => _game.Now.ThreatOf(card.Id) is Raiders));
        Quest card = _game.Now.Board().Single(quest => _game.Now.ThreatOf(quest.Id) is Raiders);
        for (int left = card.LastWeek - _game.Now.Week() + 1; left >= 1; left--)
        {
            Assert.Equal(left, Assert.Single(_game.Now.ComingUp(5).OfType<ThreatEnds>()).In);
            Assert.IsType<ThreatEnds>(_game.Now.ComingUp(5).First(one => one.In == left));
            _game.NextWeek();
        }
    }

    [Fact]
    public void ALessonEndsWhenItsPupilIsSoFar()
    {
        _game.Do(change => change.Build(new("training-ground")));
        (Id<Unit> pupil, Id<Unit> teacher) = (_game.JoinsPlain(Standing.Merc, "melee", 3), _game.JoinsPlain(Standing.Merc, "melee", 9));
        Assert.Empty(_game.Now.ComingUp(99).OfType<LessonEnds>());
        _game.Must(new Teach(pupil, new("melee"), teacher, 5));
        LessonEnds ends = Assert.Single(_game.Now.ComingUp(99).OfType<LessonEnds>());
        Assert.Equal((pupil, new Key<Skill>("melee"), _game.Now.ProspectOf(_game.Now.LessonOf(pupil)!)!.Weeks), (ends.Pupil, ends.Skill, ends.In));
    }

    [Fact]
    public void WhatNobodyHasPromisedLapsesTogether()
    {
        _game.JoinsPlain(Standing.Merc, "melee", 5);
        _game.Do(change => change.Build(new("contracts-office")));
        (int soon, int later) = (Lapse(2), Lapse(3));
        foreach (int weeks in new[] { 2, 2, 3 }) _game.Do(change => change.AddSideQuest(new(FactionWork.Loan) { Weeks = weeks }));
        Assert.Equal((soon + 2, later + 1), (Lapse(2), Lapse(3)));

        int Lapse(int weeks) => _game.Now.ComingUp(9).OfType<SideQuestsLapse>().SingleOrDefault(lapse => lapse.In == weeks)?.Many ?? 0;
    }
}
