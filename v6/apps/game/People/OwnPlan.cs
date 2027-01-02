namespace Misfits.Game.People;

/// <summary>Where everything is on somebody's own paper. The same paper is their whole page, the popup of them, and what one sees of who isn't ours yet or has retired.</summary>
/// <param name="Splash">How wide the picture is. It is as high as the paper.</param>
/// <param name="SkillsHigh">What the skills share; under them stands the attack.</param>
/// <param name="Top">Where the right side begins.</param>
/// <param name="Below">Where the relic and their health stand.</param>
/// <param name="Figure">What a figure and its bubble cover at the right of the picture's foot.</param>
internal sealed record OwnPlan(float Splash, float Left, float MiddleWide, float Right, float RightWide, float SkillsHigh, float Top, float Below, float Figure)
{
    public const float Strip = 50, SkillsFrom = 122;

    /// <summary>The whole screen but for the row of faces.</summary>
    public static readonly OwnPlan Page = new(740, 836, 520, 1400, 496, 530, Top: 104, Below: 628, Figure: 150);
    /// <summary>Without what makes their spirits, so the rest moves up (D-1103 point 4128).</summary>
    public static readonly OwnPlan Popup = new(761, 836, 486, 1350, 430, 470, Top: 84, Below: 208, Figure: 0);
    /// <summary>Who stays: nothing at the right, for there is the list.</summary>
    public static readonly OwnPlan Newcomer = new(697, 772, 516, 0, 0, 430, Top: 0, Below: 0, Figure: 200);

    /// <summary>Whoever retired, on the sheet of their new life: nothing at the right, for that is what only somebody here has.</summary>
    public static readonly OwnPlan Retired = Newcomer with { Figure = 0 };

    /// <summary>So wide it is without what stands at the right.</summary>
    public float WithoutRight => Left + MiddleWide;
    public float AttackFrom => SkillsFrom + SkillsHigh + 22;
    /// <summary>Under the attack there is room for their life.</summary>
    public float LifeFrom => AttackFrom + 110;
}
