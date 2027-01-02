using System.Text.Json;
using Misfits.Content;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Fort;
using Misfits.Game.Goals;
using Misfits.Game.Journal;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens.Start;
using Misfits.NewGame;
using Misfits.Records;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Screens;

/// <summary>Before a game is open: the title, and the way from there to a game.</summary>
internal sealed partial class OpenGame
{
    /// <summary>What is played at the title, and while a company is made: any piece of these seasons, drawn anew each time (D-1103 point 4731).</summary>
    private const string TitleSeason = "summer", NewCompanySeason = "autumn";
    /// <summary>Who the player was, for the next company. It is no part of a game and no part of the profile, which only remembers what was done.</summary>
    private string LastSelfAt => Path.Combine(_folder, "last-self.json");

    /// <summary>The game that was open is saved and closed.</summary>
    public async void ToTitle()
    {
        _open.CloseAll();
        Close();
        (_page.Visible, _title.Visible) = (false, true);
        _fortSounds?.IsQuiet = true;
        _music?.AtHome(TitleSeason, beginsAnew: true);
        // On an old hard disk the folder takes a while.
        IReadOnlyList<FoundSave> all = await Task.Run(_saves.All);
        if (IsInstanceValid(_title)) _title.Show(all.FirstOrDefault(save => save.About is not null));
        // While they look at the title.
        await Printed.ReadNewCompany();
    }

    /// <summary>A company's pages, from the player's own person to the difficulty.</summary>
    private void NewCompany()
    {
        Founder founder = new(_rules, reading => Kept.Of(reading, _profile.All.Select(entry => entry.What), LastSelfWritten()));
        StartPages pages = new(_kit, _open, _toasts, founder, _words, (voice, clip) => _sounds?.Say(voice, clip, cutsIn: true), IsFirstTimeMaking, BackToTheTitle, () => Begins(founder));
        _open.Open(pages, Layer.Page, onEscape: pages.Back);
        _music?.AtHome(NewCompanySeason, beginsAnew: true);

        void BackToTheTitle()
        {
            _open.CloseTop();
            _music?.AtHome(TitleSeason, beginsAnew: true);
        }
    }

    private bool IsFirstTimeMaking()
    {
        if (_kept.Now.HasMadeSomebody) return false;
        _kept.Set(_kept.Now with { HasMadeSomebody = true });
        return true;
    }

    /// <summary>As on a computer where nobody has played, but for the companies and the options. A company that is open is saved and closed: it keeps the goals it has done.</summary>
    private void ForgetProgress()
    {
        ToTitle();
        try
        {
            _profile.Forget();
            File.Delete(LastSelfAt);
        }
        catch (Exception fault) when (fault is IOException or UnauthorizedAccessException)
        {
            _toasts.Say(_kit, new("session/save-failed", [new Slot("why", fault.Message)]), Tone.Bad);
            return;
        }
        _kept.Set(_kept.Now with { HasMadeSomebody = false });
        _toasts.Say(_kit, Line.Of("options/reset-done"), Tone.Good);
    }

    private void Begins(Founder founder)
    {
        LastSelf you = LastSelf.Of(founder.Reading);
        if (founder.Do(new Begin()) is { } no)
        {
            _toasts.Say(_kit, no.Why, Tone.Bad);
            return;
        }
        Keep(you);
        _open.CloseAll();
        Printed.ForgetNewCompany();
        Take(new(_rules, founder.State, new Desk(), _profile, Place()));
        // What is there to do first stands in the middle once the story is closed (D-1103 point 4564).
        if (_game!.Reading.FollowedGoals().FirstOrDefault() is { } first) _ofGoals.Enqueue(new GoalOpened(first));
        OpeningBox.Open(_kit, _open, _game!.Reading.OpeningStory());
    }

    private LastSelf? LastSelfWritten()
    {
        try { return JsonSerializer.Deserialize<LastSelf>(File.ReadAllBytes(LastSelfAt)); }
        catch (Exception fault) when (fault is IOException or UnauthorizedAccessException or JsonException) { return null; }
    }

    private void Keep(LastSelf you)
    {
        try { File.WriteAllBytes(LastSelfAt, JsonSerializer.SerializeToUtf8Bytes(you)); }
        catch (Exception fault) when (fault is IOException or UnauthorizedAccessException) { } // The next company only begins without them.
    }

    private SessionPlace Place() => new(_saves.Folder, Path.Combine(_folder, "reports"), BuildNumber.Full, ContentFolder.Fingerprint(_files), SaveNote.Of)
    {
        ProfileRules =
        [
            ProfileRule.On<StepDone>((_, done) => [Kept.NameOf(done)]),
            ProfileRule.On<EpithetEarned>((_, earned) => [Kept.NameOf(earned)]) with { With = NamesFor },
            ProfileRule.On<DecorationWon>((_, won) => [Kept.NameOf(won)]),
            ProfileRule.On<Prestige.RungReached>((reading, reached) => Kept.NameOf(reading, reached) is { } opened ? [opened] : []),
            .. Found.Facts.Select(fact => new ProfileRule(fact, Found.By) { With = NamesFor }),
        ],
    };

    /// <summary>Whom a story was about, and who came with a face: in the Journal they keep their names, in every later game.</summary>
    private IReadOnlyDictionary<string, string>? NamesFor(Reading reading, Fact fact) => fact switch
    {
        EventCame came when reading.NewsStory(came.Story) is { } story => _stories.NamesIn(reading, story),
        EpithetEarned earned => new Dictionary<string, string> { [AchievementsKept.Who] = reading.Unit(earned.Unit).Name.Given, [AchievementsKept.Is] = reading.Unit(earned.Unit).Standing.ToString() },
        UnitJoined joined => Named(reading, joined.Unit),
        StandingChanged changed => Named(reading, changed.Unit),
        _ => null,
    };

    private static Dictionary<string, string> Named(Reading reading, Id<Unit> unit) => new() { [JournalWords.Who] = reading.Unit(unit).Name.Given };
}
