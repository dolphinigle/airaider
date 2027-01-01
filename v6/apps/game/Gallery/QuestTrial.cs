using System.Globalization;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;
using Misfits.Game.Playback;
using Misfits.Game.Screens;
using Misfits.Game.Sound;
using Misfits.Media;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The week of the company "quest" (tools/saves) is ended and its quest is watched from the first word to the last: <c>--kit=quest</c>. <c>quest:4</c> four
/// times as fast, <c>quest:1:3</c> from its third part on.
/// </summary>
internal static class QuestTrial
{
    public static QuestPlayer Of(KitTools kit, string view, Action over)
    {
        int[] asked = [.. view.Split(':').Skip(1).Select(part => int.Parse(part, CultureInfo.InvariantCulture))];
        (Reading before, Reading after, Seq<Fact> facts) = SomeCompany.Week("quest");
        QuestShow show = before.QuestShow(after, facts) ?? throw new InvalidOperationException("Nobody went on a quest.");
        ShowWords words = ShowWords.Of(show, before, new PeopleWords(ContentHere.Folder, "en"), new QuestWords(ContentHere.Folder, "en")).Result;
        IMediaSource files = MediaHere.Open(out _);
        SoundPlayer heard = new(files);
        PlaySounds sounds = new(heard, new(files), new(heard, files), Fort: null);
        QuestPlayer player = new(new(kit, show, before.FortView(), words, new Figures(kit.Tables), sounds.Heard, Sharpness: 1), skill => before.NameOf(skill), new Pace { Speed = asked is [var speed, ..] ? speed : 1 }, sounds, over) { First = asked is [_, var first, ..] ? first : 0 };
        player.AddChild(sounds.Player);
        player.AddChild(sounds.Music);
        return player;
    }
}
