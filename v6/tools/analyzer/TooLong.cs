using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.Diagnostics;
using Microsoft.CodeAnalysis.Text;
namespace Misfits.Analyzer;

/// <summary>Points at a file over 400 lines and a function over 60. A question to whoever reads the code, not an error: some things are long by nature.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class TooLong : DiagnosticAnalyzer
{
    private const int FileLines = 400, FunctionLines = 60;
    private static readonly DiagnosticDescriptor Rule = new("MF002", "Too long", "{0} has {1} lines: is it two things?", "Misfits", DiagnosticSeverity.Warning, true);
    public override ImmutableArray<DiagnosticDescriptor> SupportedDiagnostics { get; } = [Rule];

    public override void Initialize(AnalysisContext context)
    {
        context.ConfigureGeneratedCodeAnalysis(GeneratedCodeAnalysisFlags.None);
        context.EnableConcurrentExecution();
        context.RegisterSyntaxTreeAction(at =>
        {
            int lines = at.Tree.GetText(at.CancellationToken).Lines.Count;
            if (lines > FileLines) at.ReportDiagnostic(Diagnostic.Create(Rule, Location.Create(at.Tree, new TextSpan(0, 0)), Path.GetFileName(at.Tree.FilePath), lines));
        });
        context.RegisterSyntaxNodeAction(at =>
        {
            FileLinePositionSpan span = at.Node.GetLocation().GetLineSpan();
            int lines = span.EndLinePosition.Line - span.StartLinePosition.Line + 1;
            if (lines > FunctionLines) at.ReportDiagnostic(Diagnostic.Create(Rule, at.Node.GetFirstToken().GetLocation(), "This function", lines));
        }, SyntaxKind.MethodDeclaration, SyntaxKind.ConstructorDeclaration, SyntaxKind.LocalFunctionStatement);
    }
}
