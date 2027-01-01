using System.Text;
using Misfits.Game.Fort;
using Misfits.Media;
using Xunit;

namespace Misfits.Game.Tests;

public sealed class FiguresTests
{
    private sealed class OneSheet(string points) : IMediaSource
    {
        public MediaFile? Find(string key) => new(0, 0, () => Encoding.UTF8.GetBytes("{\"pxPerCm\": 2, \"poses\": {\"idle\": {\"box\": [0, 0, 200, 400], \"low\": 0.95, \"points\": {" + points + "}}}}"));
    }

    /// <summary>One sheet in twenty-seven has a pose whose neck wasn't found; whoever has it still stands in the fort.</summary>
    [Theory]
    [InlineData("\"neck\": [0.5, 0.2]", 80)]
    [InlineData("\"shoulderL\": [0.4, 0.24], \"shoulderR\": [0.6, 0.26]", 100)]
    [InlineData("\"head\": [0.5, 0.1]", 74)]
    [InlineData("\"crown\": [0.5, 0]", 76)]
    [InlineData("\"footL\": [0.4, 0.9]", 88)]
    public void ANeckIsFoundOrGuessed(string points, float down)
    {
        Frame frame = new Figures(new(new OneSheet(points))).Of(new("orc-man/cooking-1", "idle")).Frame;
        Assert.Equal(down, frame.Neck.Y, .01f);
        Assert.True(frame.Neck.Y < frame.Chest.Y && frame.Chest.Y < frame.Waist.Y);
    }
}
