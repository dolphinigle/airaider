namespace Misfits.Core;

/// <summary>Something that happens once, written in content: a gift, a wound. It has the name of the call it makes.</summary>
public abstract record Effect;

public static class Effects
{
    /// <summary>Carries them out, one after the other. The reason goes with them into every list that says where something came from.</summary>
    public static void Do(this Change change, Seq<Effect> effects, Cast cast, Line why)
    {
        foreach (Effect effect in effects) change.Now.Rules.All.DoerOf(effect.GetType())(change, effect, cast, why);
    }
}
