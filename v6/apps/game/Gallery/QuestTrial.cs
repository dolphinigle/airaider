using System.Globalization;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;
using Misfits.Game.Playback;
using Misfits.Game.Screens;
using Misfits.Game.Sound;
using Misfits.Media;
using Misfits.Quests;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The week of the company "quest" (tools/saves) is ended and its quest is watched from the first word to the last: <c>--kit=quest</c>. <c>quest:4</c> four
/// times as fast, <c>quest:1:3</c> from its third part on, <c>quest@crypt</c> that of the company "crypt".
/// </summary>
internal static class QuestTrial
{
    public static QuestPlayer Of(KitTools kit, string view, Action over)
    {
        string company = view.Split(':')[0] is var name && name.Contains('@') ? name[(name.IndexOf('@') + 1)..] : "quest";
        int[] asked = [.. view.Split(':').Skip(1).Select(part => int.Parse(part, CultureInfo.InvariantCulture))];
        (Reading before, Reading after, Seq<Fact> facts) = SomeCompany.Week(company);
        QuestShow show = before.QuestShow(after, facts) ?? throw new InvalidOperationException("Nobody went on a quest.");
        ShowWords words = ShowWords.Of(show, before, new PeopleWords(ContentHere.Folder, "en"), new QuestWords(ContentHere.Folder, "en"), new EnemyWords(ContentHere.Folder, "en")).Result;
        GameSession beside = SomeCompany.SessionOf(company);
        // What the eye should see, to compare with the film: every line, how it is said, and the face that goes with it.
        foreach (Spoken line in show.Answers.Concat(words.Begins).Concat(show.Stops.SelectMany(stop => stop.Before.Concat(stop.After))).Concat(show.Home.Says))
            if (words[line] is { } said) Godot.GD.Print($"{line.When} {line.Remark.Moment} | {said.Says} | {said.Expression} -> {Faces.Of(said.Expression?.Name)}");
        IMediaSource files = MediaHere.Open(out _);
        SoundPlayer heard = new(files);
        PlaySounds sounds = new(heard, new(files), new(heard, files), Fort: null);
        QuestPlayer player = new(PlayTools.Of(kit, show, before.FortView(), words, sounds.Heard, now => beside.Ask(Chances.OnTheWay, now) is { IsKnown: true } known ? known.Last : null), skill => before.NameOf(skill), new Pace { Speed = asked is [var speed, ..] ? speed : 1 }, sounds, over) { First = asked is [_, var first, ..] ? first : 0 };
        // How long each part is, by the pictures of a film.
        player.Goes += part => Godot.GD.Print($"part {part} begins at picture {Godot.Engine.GetProcessFrames()}");
        player.AddChild(sounds.Player);
        player.AddChild(sounds.Music);
        return player;
    }
}
