import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import PDFDocument from "pdfkit";
import dayjs from "dayjs";
import SVGtoPDF from "svg-to-pdfkit";
import { env } from "../../config/env.js";

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const projectRoot = path.resolve(currentDir, "..", "..", "..", "..");

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(Number(value));
}

function formatDate(value) {
  return dayjs(value).format("DD/MM/YYYY");
}

function formatCpf(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 11);

  if (digits.length !== 11) {
    return value || "-";
  }

  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function formatCnpj(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 14);

  if (digits.length !== 14) {
    return value || "-";
  }

  return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
}

function formatDocument(value) {
  const digits = String(value || "").replace(/\D/g, "");

  if (digits.length === 11) {
    return formatCpf(value);
  }

  if (digits.length === 14) {
    return formatCnpj(value);
  }

  return value || "-";
}

function getDocumentLabel(value) {
  const digits = String(value || "").replace(/\D/g, "");

  if (digits.length === 11) {
    return "CPF";
  }

  if (digits.length === 14) {
    return "CNPJ";
  }

  return "CPF/CNPJ";
}

function formatServiceType(serviceType) {
  const labels = {
    dumpster_rental: "Locacao de tambores",
    material_removal: "Retirada de material",
    cleaning: "Limpeza"
  };

  return labels[serviceType] || serviceType;
}

async function loadLogoBuffer() {
  if (!env.companyLogoUrl) {
    return null;
  }

  if (env.companyLogoUrl.startsWith("http")) {
    const response = await fetch(env.companyLogoUrl);

    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("svg")) {
      return {
        kind: "svg",
        content: await response.text()
      };
    }

    const arrayBuffer = await response.arrayBuffer();
    return {
      kind: "image",
      content: Buffer.from(arrayBuffer)
    };
  }

  const candidatePaths = path.isAbsolute(env.companyLogoUrl)
    ? [env.companyLogoUrl]
    : [
        path.resolve(process.cwd(), env.companyLogoUrl),
        path.resolve(projectRoot, env.companyLogoUrl)
      ];

  for (const candidatePath of candidatePaths) {
    try {
      const fileContent = await readFile(candidatePath);
      const isSvg = path.extname(candidatePath).toLowerCase() === ".svg";

      return {
        kind: isSvg ? "svg" : "image",
        content: isSvg ? fileContent.toString("utf8") : fileContent
      };
    } catch {
      continue;
    }
  }

  return null;
}

function drawRoundedCard(doc, x, y, width, height, fillColor = "#FFFFFF") {
  doc.save();
  doc.roundedRect(x, y, width, height, 18).fill(fillColor);
  doc.restore();
}

function drawField(doc, label, value, x, y, width, valueFontSize = 10.5) {
  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor("#8D601F")
    .text(label.toUpperCase(), x, y, { width });
  doc
    .font("Helvetica")
    .fontSize(valueFontSize)
    .fillColor("#23180D")
    .text(value || "-", x, y + 13, { width });
}

function drawMetricCard(doc, label, value, x, y, width) {
  drawRoundedCard(doc, x, y, width, 58, "#FFF8EC");
  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor("#7A501A")
    .text(label.toUpperCase(), x + 14, y + 12, { width: width - 28 });
  doc
    .font("Helvetica-Bold")
    .fontSize(14)
    .fillColor("#20160E")
    .text(value, x + 14, y + 28, { width: width - 28 });
}

export async function generateServiceOrderPdf(order) {
  const logoAsset = await loadLogoBuffer();

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      margin: 34,
      size: "A4"
    });
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.rect(0, 0, doc.page.width, 142).fill("#1F160F");
    doc.rect(0, 142, doc.page.width, 7).fill("#C97C1E");

    if (logoAsset?.kind === "image") {
      doc.image(logoAsset.content, 28, 16, { fit: [160, 108] });
    }

    if (logoAsset?.kind === "svg") {
      SVGtoPDF(doc, logoAsset.content, 28, 16, {
        width: 160,
        height: 108,
        preserveAspectRatio: "xMinYMin meet"
      });
    }

    doc
      .font("Helvetica-Bold")
      .fontSize(22)
      .fillColor("#FFF8EC")
      .text(env.companyName, 205, 28, { width: 220 });
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#E6D5C0")
      .text(env.companyPhone || "(11) 91798-2038", 205, 56);
    doc.text(env.companyEmail || "zabaentulhos@gmail.com", 205, 72);
    doc.text(env.companyDocument || "CNPJ 65.203.885/0001-71", 205, 88);
    doc.text(
      env.companyAddress || "Coletas em tambores de 200L e retiradas programadas",
      205,
      104,
      { width: 220 }
    );

    doc
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .fillColor("#FFE3B7")
      .text("NUMERO DA ORDEM", 402, 28, { width: 156, align: "right" });
    doc
      .font("Helvetica-Bold")
      .fontSize(13)
      .fillColor("#FFFFFF")
      .text(order.order_number, 378, 44, { width: 180, align: "right" });
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#E6D5C0")
      .text(`Emitido em ${formatDate(order.order_created_at)}`, 378, 64, {
        width: 180,
        align: "right"
      });

    drawRoundedCard(doc, 34, 170, 528, 132, "#F6EFE7");
    doc
      .font("Helvetica-Bold")
      .fontSize(13)
      .fillColor("#20160E")
      .text("Dados do cliente", 52, 188);

    drawField(doc, "Cliente", order.customer_name, 52, 212, 190);
    drawField(
      doc,
      getDocumentLabel(order.customer_document),
      formatDocument(order.customer_document),
      254,
      212,
      120
    );
    drawField(doc, "Telefone", order.phone, 386, 212, 156);
    drawField(doc, "Endereco", order.address, 52, 248, 322);
    drawField(
      doc,
      "Ponto de referencia",
      order.reference_point || "Nao informado",
      386,
      248,
      156
    );

    drawMetricCard(doc, "Servico", formatServiceType(order.service_type), 34, 324, 170);
    drawMetricCard(doc, "Tambores", String(order.dumpsters_count), 216, 324, 104);
    drawMetricCard(doc, "Entrega", formatDate(order.delivery_date), 332, 324, 110);
    drawMetricCard(doc, "Retirada", formatDate(order.pickup_date), 454, 324, 108);

    drawRoundedCard(doc, 34, 404, 528, 118, "#FFFFFF");
    doc
      .font("Helvetica-Bold")
      .fontSize(13)
      .fillColor("#20160E")
      .text("Resumo operacional e financeiro", 52, 422);

    drawField(doc, "Valor do servico", formatCurrency(order.price), 52, 448, 160, 11.5);
    drawField(
      doc,
      "Status financeiro",
      order.income_confirmed
        ? "Receita confirmada no sistema."
        : "Receita pendente de baixa pelo proprietario.",
      230,
      448,
      292
    );
    drawField(
      doc,
      "Confirmacao do local",
      "Local validado pelo endereco confirmado no mapa no momento do cadastro.",
      52,
      482,
      470
    );

    if (order.notes) {
      drawRoundedCard(doc, 34, 534, 528, 82, "#FFF8EC");
      doc
        .font("Helvetica-Bold")
        .fontSize(13)
        .fillColor("#20160E")
        .text("Observacoes", 52, 552);
      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor("#5B4A37")
        .text(order.notes, 52, 574, { width: 470 });
    }

    const signatureY = order.notes ? 632 : 546;
    drawRoundedCard(doc, 34, signatureY, 528, 126, "#F8F3EB");
    doc
      .font("Helvetica-Bold")
      .fontSize(13)
      .fillColor("#20160E")
      .text("Assinatura do cliente", 52, signatureY + 18);
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#5B4A37")
      .text(
        "Ao assinar abaixo, o cliente confirma a solicitacao e os dados operacionais descritos neste documento.",
        52,
        signatureY + 40,
        { width: 470 }
      );

    doc
      .save()
      .moveTo(72, signatureY + 94)
      .lineTo(330, signatureY + 94)
      .lineWidth(1)
      .strokeColor("#9E835F")
      .stroke()
      .restore();

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#6C5942")
      .text("Assinatura do cliente", 72, signatureY + 100);
    doc.text(
      `${getDocumentLabel(order.customer_document)}: ${formatDocument(order.customer_document)}`,
      72,
      signatureY + 114
    );

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#7A6A58")
      .text(
        `${env.companyEmail || "zabaentulhos@gmail.com"}  |  ${
          env.companyDocument || "CNPJ 65.203.885/0001-71"
        }  |  Documento gerado automaticamente`,
        34,
        748,
        { align: "center", width: 528 }
      );

    doc.end();
  });
}
