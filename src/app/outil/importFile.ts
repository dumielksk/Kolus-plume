"use client";

/** Lit un fichier Word, PDF ou texte dans le navigateur. Rien n'est envoyé au serveur. */
const MAX_BYTES = 15 * 1024 * 1024;

export async function readFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (file.size > MAX_BYTES) throw new Error("Fichier trop lourd (plus de 15 Mo). Enregistrez-le sans images ou copiez-collez le texte.");
  if (name.endsWith(".doc")) throw new Error("L'ancien format Word (.doc) n'est pas lu. Dans Word, faites « Enregistrer sous » au format .docx, puis réimportez.");
  try {
    return await readKnown(file, name);
  } catch (e) {
    if (e instanceof Error && /^(Ce PDF|Format|Ce fichier Word)/.test(e.message)) throw e;
    if (e && typeof e === "object" && "name" in e && (e as { name: string }).name === "PasswordException") {
      throw new Error("Ce PDF est protégé par un mot de passe. Retirez la protection puis réimportez.");
    }
    throw new Error("Ce fichier n'a pas pu être lu. Il est peut-être abîmé : ouvrez-le, enregistrez-le à nouveau, ou copiez-collez le texte.");
  }
}

async function readKnown(file: File, name: string): Promise<string> {
  if (name.endsWith(".txt") || name.endsWith(".md") || file.type === "text/plain") return await file.text();
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth/mammoth.browser");
    const r = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    const t = r.value.replace(/\n{3,}/g, "\n\n").trim();
    if (!t) throw new Error("Ce fichier Word ne contient pas de texte.");
    return t;
  }
  if (name.endsWith(".pdf")) {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const content = await (await pdf.getPage(i)).getTextContent();
      let line = "";
      let lastY: number | null = null;
      const lines: string[] = [];
      for (const item of content.items) {
        if (!("str" in item)) continue;
        const y = item.transform[5];
        if (lastY !== null && Math.abs(y - lastY) > 2) { lines.push(line); line = ""; }
        line += item.str;
        if (item.hasEOL) { lines.push(line); line = ""; }
        lastY = y;
      }
      lines.push(line);
      pages.push(lines.join("\n"));
    }
    const text = pages.join("\n\n")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/([^.!?:»\n])\n(?=[a-zàâçéèêëîïôûùüÿœ])/g, "$1 ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    if (!text) throw new Error("Ce PDF ne contient pas de texte sélectionnable (document scanné ?).");
    return text;
  }
  throw new Error("Format non pris en charge. Utilisez Word (.docx), PDF, .txt ou .md.");
}

/** Crée un fichier Word à partir du texte réécrit et lance le téléchargement. */
export async function downloadDocx(text: string, filename = "texte-plume.docx") {
  const { Document, Packer, Paragraph, TextRun } = await import("docx");
  const doc = new Document({
    sections: [{
      children: text.split(/\n\s*\n/).map((p) => new Paragraph({ children: [new TextRun({ text: p.replace(/\n/g, " "), font: "Calibri", size: 24 })], spacing: { after: 200 } })),
    }],
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
