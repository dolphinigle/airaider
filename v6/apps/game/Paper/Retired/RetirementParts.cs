using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper.Retired;

/// <summary>Who retired or is back, as a story of the week's paper (screens/paper-8-retires, paper-9-comes-back).</summary>
internal static class RetirementParts
{
    public static StoryParts Of(KitTools kit, RetirementStory story, PaperTexts texts, StorySize size, PaperDoes does)
    {
        List<StoryFoot> foot = [];
        // Their letter is what one presses; whoever is back has something to say instead.
        if (!story.IsBack && texts.Letters.GetValueOrDefault(story.Life.Who.Unit) is { } letter)
        {
            Envelope envelope = new(kit, story.Life.Who, letter.Greeting, () => does.ToLetter(story.Life.Who.Unit));
            foot.Add(new(envelope, envelope.HighAt) { Wide = Envelope.Widest });
        }
        foreach (RemarkView? says in new[] { story.OwnWords, story.Says })
            if (StoryFoot.Of(kit, says, says is null ? null : texts.Said.GetValueOrDefault(says.Remark), size) is { } said) foot.Add(said);
        return new(story.Star, kit.Book.Said(story.Title), kit.Book.Say(story.Below), new HomePicture(kit, story.Life, story.IsBack), story.IsBack ? HomePicture.Under : 0)
        {
            Did = story.Mood is { } weeks ? [new(Signs.Numbers + "morale", kit.Book.Say(Line.Of("mail-room/low-morale")), weeks, Colours.Bad)] : [],
            Foot = foot,
            Shape = HomePicture.Shape,
            IsFootSideBySide = size != StorySize.Half,
        };
    }
}
