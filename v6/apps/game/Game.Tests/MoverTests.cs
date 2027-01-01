using System.Text;
using Godot;
using Misfits.Game.Fort;
using Misfits.Game.People;
using Misfits.Media;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>People move from drawing to drawing (D-1103 point 2123): each bends towards the next, and they change places in the middle.</summary>
public sealed class MoverTests
{
    private const float Frame = 1 / 60f;
    private static readonly string[] Poses = ["idle", "talk", "work", "work-b", "windup", "attack", "hurt", "walk", "walk-b", "defeated"];

    /// <summary>A sheet on which every pose is the same but for the right hand, which is a little further along in each.</summary>
    private sealed class Sheet(string moreOfWork) : IMediaSource
    {
        public MediaFile? Find(string key) => new(0, 0, () => Encoding.UTF8.GetBytes("{\"pxPerCm\": 2, \"shift\": {\"work\": [10, 4]}, \"poses\": {" + string.Join(",", Poses.Select(PoseOf)) + "}}"));

        private string PoseOf(string pose, int number)
        {
            string hand = (.5 + .04 * number).ToString(System.Globalization.CultureInfo.InvariantCulture);
            return $$$"""
                "{{{pose}}}": {"box": [0, 0, 200, 400], "low": 0.95, "points": {"neck": [0.5, 0.2], "crown": [0.5, 0], "waist": [0.5, 0.5], "shoulderL": [0.4, 0.24], "handL": [0.3, 0.5],
                "shoulderR": [0.6, 0.24], "handR": [{{{hand}}}, 0.4], "footL": [0.35, 0.95], "footR": [0.65, 0.95]}{{{(pose == "work-b" ? moreOfWork : "")}}}}
                """;
        }
    }

    private static Mover Somebody(string moreOfWork = ", \"contact\": {\"at\": [0.5, 0.5], \"flies\": \"sparks\"}")
    {
        Figures figures = new(new(new Sheet(moreOfWork)));
        Pose Of(string pose) => figures.OnSheet("people/orc-man/cooking-1", pose);
        return new(Of, pose => Of(pose).Box.Size * Of(pose).Feet) { StrikesAtWork = () => Of("work-b").Strikes };
    }

    [Fact]
    public void ADrawingBendsTowardsTheNextAndTheyChangePlacesInTheMiddle()
    {
        Mover mover = Somebody();
        mover.Take("idle");
        Assert.Null(mover.Now.Bend);
        mover.Take("talk");
        Assert.Equal(("talk", "idle"), (mover.Pose, mover.Now.Pose));
        float before = 0;
        while (mover.Now.Pose == "idle")
        {
            Assert.True(mover.Now.Share >= before);
            before = mover.Now.Share;
            mover.Pass(Frame);
        }
        Assert.True(before > .1f && mover.Now.Share > .1f);
        mover.Pass(1);
        Assert.Equal(new("talk", null, 0, default), mover.Now);
    }

    [Theory]
    [InlineData("sparks", 1.5)]
    [InlineData("steam", 2.1)]
    public void WhoeverWorksStrikesOnceInEveryStroke(string flies, double stroke)
    {
        Mover mover = Somebody($", \"contact\": {{\"at\": [0.5, 0.5], \"flies\": \"{flies}\"}}");
        int blows = 0;
        mover.Changed += pose => blows += pose == "work-b" ? 1 : 0;
        mover.Take("work");
        for (double now = 0; now < stroke * 10 - .1; now += Frame) mover.Pass(Frame);
        Assert.Equal(10, blows);
        Assert.Equal("work", mover.Pose);
    }

    [Fact]
    public void ABlowComesUponThemAtOnceAndAStrikeIsShort()
    {
        Mover mover = Somebody();
        mover.Take("idle");
        mover.Take("hurt");
        Assert.Equal("hurt", mover.Now.Pose);
        mover.Take("windup");
        mover.Pass(.3f);
        // Drawn back a little further before it falls.
        Assert.True(mover.Now.Pose == "windup" && mover.Now.Share < 0);
        mover.Take("attack");
        mover.Pass(.08f);
        Assert.Equal("attack", mover.Now.Pose);
    }

    [Fact]
    public void TheLegsCloseAndChangeInTheMiddleOfAStep()
    {
        Mover mover = Somebody();
        List<string> seen = [];
        mover.Changed += seen.Add;
        for (float steps = 0; steps < 3; steps += .05f) mover.Step(steps);
        Assert.Equal(["walk", "walk-b", "walk", "walk-b"], seen);
        Bend closing = mover.Now.Bend!;
        Assert.Single(closing.Parts, part => part is { Kind: PartKind.Leg, Goes.Z: 1 });
    }

    [Fact]
    public void AToolGoesWithTheHandThatHoldsIt()
    {
        string tool(string at) => $", \"items\": [{{\"grip\": [{at}, 0.4], \"head\": [{at}, 0.1]}}]";
        Figures figures = new(new(new Sheet(tool("0.62"))));
        Pose work = figures.OnSheet("people/orc-man/cooking-1", "work-b");
        Bend bend = Bend.Towards(work, figures.OnSheet("people/orc-man/cooking-1", "work"), Vector2.Zero);
        BodyPart hammer = Assert.Single(bend.Parts, part => part.Kind == PartKind.Tool);
        Assert.Equal(PartKind.Arm, bend.Parts[(int)hammer.Goes.Y].Kind);
        Assert.Equal(.62f * 200, bend.Parts[(int)hammer.Goes.Y].Lies.Z, .01f);
    }
}
