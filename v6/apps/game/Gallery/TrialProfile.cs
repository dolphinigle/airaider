using System.Text.Json;
using Misfits.Session;

namespace Misfits.Game.Gallery;

/// <summary>A profile with things in it that nobody has played for.</summary>
internal static class TrialProfile
{
    public static Profile Of(IReadOnlyCollection<ProfileEntry> all)
    {
        string file = Path.Combine(Path.GetTempPath(), $"profile-trial-{Environment.ProcessId}.json");
        File.WriteAllBytes(file, JsonSerializer.SerializeToUtf8Bytes(all));
        Profile profile = Profile.Open(file);
        File.Delete(file);
        return profile;
    }
}
