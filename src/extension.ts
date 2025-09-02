import * as vscode from 'vscode';
import { getSecureReviewFromAI, ReviewItem } from './aiClient';

export function activate(context: vscode.ExtensionContext) {
  console.log('✅ Extension "kodesen1" aktif.');

  const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
    statusBarItem.text = "🛡️ Kodesen"; // Pakai icon dari codicons
    statusBarItem.command = "kodesen1.analyzeCode";   // Jalankan command kamu
    statusBarItem.tooltip = "Klik untuk analisis keamanan kode";
    statusBarItem.show();

    context.subscriptions.push(statusBarItem);

  const disposable = vscode.commands.registerCommand('kodesen1.analyzeCode', async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage('Tidak ada editor aktif.');
      return;
    }

    const document = editor.document;
    const code = document.getText(editor.selection.isEmpty ? undefined : editor.selection);

    if (!code.trim()) {
      vscode.window.showWarningMessage('Tidak ada kode untuk dianalisis.');
      return;
    }

    vscode.window.showInformationMessage("🔍 Mengirim kode ke AI untuk analisis keamanan...");

    try {
      const result: ReviewItem[] = await getSecureReviewFromAI(code);

      if (result.length === 0) {
        vscode.window.showInformationMessage("✅ Tidak ditemukan kerentanan besar.");
        return;
      }

      // Tampilkan hasil ke Output Panel
      const output = vscode.window.createOutputChannel("Kodesen1 Secure Review");
      output.clear();
      result.forEach(item => {
        output.appendLine(`🔴 Line ${item.line}: ${item.kerentanan}`);
        output.appendLine(`  📌 Penjelasan: ${item.penjelasan}`);
        output.appendLine(`  🔎 Jenis Kerentanan: ${item.jenis_kerentanan}`)
        output.appendLine(`  ✅ Saran: ${item.saran}\n`);
        output.appendLine(`  🛡️ Contoh perbaikan:\n${item.contoh_perbaikan || '-'}\n`);
      });
      output.show();

      // Tambahkan diagnostic/hint ke editor
      const diagnostics: vscode.Diagnostic[] = [];
      result.forEach(item => {
        const line = item.line > 0 ? item.line - 1 : 0; // baris mulai dari 0
        const range = new vscode.Range(line, 0, line, 1000);

        // Kode Hover
        const diag = new vscode.Diagnostic(
          range,
          `🛡️ Secure Coding Tip:\n${item.contoh_perbaikan}`,
          vscode.DiagnosticSeverity.Warning
        );

        diagnostics.push(diag);
      });

      const collection = vscode.languages.createDiagnosticCollection('kodesen1');
      collection.set(document.uri, diagnostics);

      vscode.window.showInformationMessage(`🛡️ Ditemukan ${result.length} potensi kerentanan.`);
    } catch (err: any) {
      vscode.window.showErrorMessage("❌ Error: " + err.message);
    }
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}
