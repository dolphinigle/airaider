using System.Collections.Immutable;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Diagnostics;

namespace Misfits.Analyzers;

/// <summary>A long file or function is no error, but whoever reads the build has to say why it stays.</summary>
[DiagnosticAnalyzer(LanguageNames.CSharp)]
public sealed class TooLong : DiagnosticAnalyzer
{
    private const int LinesOfFile = 400, LinesOfFunction = 60;
    private static readonly DiagnosticDescriptor LongFile = new("MF2001", "A long file", "{0} lines: two things in one file?", "Misfits", DiagnosticSeverity.Warning, true);
    private static readonly DiagnosticDescriptor LongFunction = new("MF2002", "A long function", "'{0}' has {1} lines: two things in one function?", "Misfits", DiagnosticSeverity.Warning, true);

    public override ImmutableArray<DiagnosticDescriptor> SupportedDiagnostics => [LongFile, LongFunction];

    public override void Initialize(AnalysisContext context)
    {
        context.ConfigureGeneratedCodeAnalysis(GeneratedCodeAnalysisFlags.None);
        context.EnableConcurrentExecution();
        context.RegisterSyntaxTreeAction(at =>
        {
            int lines = at.Tree.GetText(at.CancellationToken).Lines.Count;
            if (lines > LinesOfFile) at.ReportDiagnostic(Diagnostic.Create(LongFile, Location.Create(at.Tree, new(0, 0)), lines));
        });
        context.RegisterSyntaxNodeAction(at =>
        {
            FileLinePositionSpan span = at.Node.GetLocation().GetLineSpan();
            int lines = span.EndLinePosition.Line - span.StartLinePosition.Line + 1;
            if (lines <= LinesOfFunction) return;
            SyntaxToken name = at.Node switch { MethodDeclarationSyntax m => m.Identifier, ConstructorDeclarationSyntax c => c.Identifier, LocalFunctionStatementSyntax l => l.Identifier, _ => default };
            at.ReportDiagnostic(Diagnostic.Create(LongFunction, name.GetLocation(), name.Text, lines));
        }, SyntaxKind.MethodDeclaration, SyntaxKind.ConstructorDeclaration, SyntaxKind.LocalFunctionStatement);
    }
}
