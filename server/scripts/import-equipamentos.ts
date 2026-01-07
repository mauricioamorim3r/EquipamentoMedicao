import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";
import { eq, or } from "drizzle-orm";
import crypto from "crypto";

import { db } from "../db";
import { equipamentos, instalacoes, polos } from "../schema";

type RawRow = Record<string, unknown>;

function normKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeCode(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ");
}

function makeSigla(base: string, minLen = 3, maxLen = 6): string {
  const cleaned = base
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^A-Z0-9]/g, "");

  const initial = cleaned.slice(0, maxLen) || "XXX";
  return initial.padEnd(minLen, "X");
}

function shortSlug(base: string, maxLen = 24): string {
  const cleaned = base
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLen);
  return cleaned || "item";
}

function stableAutoSerial(fingerprint: string): string {
  const hex = crypto.createHash("sha1").update(fingerprint).digest("hex");
  return `AUTO-${hex.slice(0, 12).toUpperCase()}`;
}

function getString(row: RawRow, keys: string[]): string | undefined {
  for (const key of keys) {
    const raw = row[key];
    if (raw === null || raw === undefined) continue;
    const value = String(raw).trim();
    if (value) return value;
  }
  return undefined;
}

function getNumber(row: RawRow, keys: string[]): number | undefined {
  const s = getString(row, keys);
  if (!s) return undefined;
  const cleaned = s.replace(/\./g, "").replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : undefined;
}

async function resolveOrCreatePoloId(
  row: RawRow,
  caches: {
    poloByNome: Map<string, number>;
    poloBySigla: Map<string, number>;
  },
): Promise<number | undefined> {
  const poloId = getNumber(row, ["polo_id", "poloid", "id_polo", "idpolo"]);
  if (poloId) return poloId;

  const poloRaw = getString(row, [
    "polo_sigla",
    "sigla_polo",
    "polo",
    "nome_polo",
    "local",
    "nome_local",
    "polo_id", // template column may contain a name instead of numeric id
  ]);
  if (!poloRaw) return undefined;

  const poloNome = poloRaw.trim();
  const poloNomeKey = poloNome.toLowerCase();
  const cachedByNome = caches.poloByNome.get(poloNomeKey);
  if (cachedByNome) return cachedByNome;

  const poloSiglaCandidate = makeSigla(poloNome);
  const poloSiglaKey = poloSiglaCandidate.toUpperCase();
  const cachedBySigla = caches.poloBySigla.get(poloSiglaKey);
  if (cachedBySigla) return cachedBySigla;

  const foundByNome = await db.query.polos.findFirst({
    where: eq(polos.nome, poloNome),
  });
  if (foundByNome) {
    caches.poloByNome.set(poloNomeKey, foundByNome.id);
    caches.poloBySigla.set(foundByNome.sigla.toUpperCase(), foundByNome.id);
    return foundByNome.id;
  }

  // Create a new polo if it doesn't exist.
  // Ensure sigla uniqueness by appending a number when needed.
  let sigla = poloSiglaCandidate;
  for (let i = 1; i <= 50; i++) {
    const exists = await db.query.polos.findFirst({ where: eq(polos.sigla, sigla) });
    if (!exists) break;
    sigla = `${poloSiglaCandidate}${i}`;
  }

  const created = await db
    .insert(polos)
    .values({ nome: poloNome, sigla, status: "ativo" } as any)
    .returning();

  const createdId = created[0]?.id;
  if (createdId) {
    caches.poloByNome.set(poloNomeKey, createdId);
    caches.poloBySigla.set(sigla.toUpperCase(), createdId);
  }
  return createdId;
}

async function resolveOrCreateInstalacaoId(
  row: RawRow,
  poloId: number,
  caches: {
    instalacaoByNome: Map<string, number>;
    instalacaoBySigla: Map<string, number>;
  },
): Promise<number | undefined> {
  const instalacaoId = getNumber(row, [
    "instalacao_id",
    "instalacaoid",
    "id_instalacao",
    "idinstalacao",
  ]);
  if (instalacaoId) return instalacaoId;

  const raw = getString(row, [
    "sigla_instalacao",
    "instalacao_sigla",
    "instalacao",
    "nome_instalacao",
    "instalacao_id", // template column may contain a name instead of numeric id
  ]);
  if (!raw) return undefined;

  const nome = raw.trim();
  const nomeKey = nome.toLowerCase();
  const cachedByNome = caches.instalacaoByNome.get(nomeKey);
  if (cachedByNome) return cachedByNome;

  const foundByNome = await db.query.instalacoes.findFirst({
    where: eq(instalacoes.nome, nome),
  });
  if (foundByNome) {
    caches.instalacaoByNome.set(nomeKey, foundByNome.id);
    caches.instalacaoBySigla.set(foundByNome.sigla.toUpperCase(), foundByNome.id);
    return foundByNome.id;
  }

  // Create a new instalacao if it doesn't exist.
  let siglaBase = makeSigla(nome, 3, 12);
  let sigla = siglaBase;
  for (let i = 1; i <= 50; i++) {
    const exists = await db.query.instalacoes.findFirst({ where: eq(instalacoes.sigla, sigla) });
    if (!exists) break;
    sigla = `${siglaBase}-${i}`;
  }

  const created = await db
    .insert(instalacoes)
    .values({ poloId, nome, sigla, status: "ativo" } as any)
    .returning();

  const createdId = created[0]?.id;
  if (createdId) {
    caches.instalacaoByNome.set(nomeKey, createdId);
    caches.instalacaoBySigla.set(sigla.toUpperCase(), createdId);
  }
  return createdId;
}

function normalizeHeaders(row: RawRow): RawRow {
  const out: RawRow = {};
  for (const [k, v] of Object.entries(row)) {
    out[normKey(k)] = v;
  }
  return out;
}

async function importEquipamentos(inputPath: string) {
  const abs = path.isAbsolute(inputPath)
    ? inputPath
    : path.resolve(process.cwd(), inputPath);

  if (!fs.existsSync(abs)) {
    throw new Error(`Arquivo não encontrado: ${abs}`);
  }

  console.log(`📥 Importando equipamentos de: ${abs}`);

  const fileBuffer = fs.readFileSync(abs);
  const workbook = XLSX.read(fileBuffer, { type: "buffer", raw: false });
  const preferredSheet = workbook.SheetNames.find((name) => {
    const n = name.trim().toLowerCase();
    return n === "dados" || n.includes("dados");
  });
  const firstSheetName = workbook.SheetNames[0];
  const sheetNameToUse = preferredSheet ?? firstSheetName;
  if (!sheetNameToUse) throw new Error("Arquivo sem planilhas.");

  const sheet = workbook.Sheets[sheetNameToUse];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });

  if (rows.length === 0) {
    console.log("ℹ️  Nenhuma linha encontrada.");
    return;
  }

  const defaultPolo = await db.query.polos.findFirst();
  const defaultInstalacao = await db.query.instalacoes.findFirst();
  if (!defaultPolo || !defaultInstalacao) {
    throw new Error(
      "Não existe Polo/Instalação no banco. Rode `npm run db:seed:sqlite` antes.",
    );
  }

  const caches = {
    poloByNome: new Map<string, number>(),
    poloBySigla: new Map<string, number>(),
    instalacaoByNome: new Map<string, number>(),
    instalacaoBySigla: new Map<string, number>(),
  };

  const serialsSeenInFile = new Set<string>();

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const original = rows[rowIndex];
    const row = normalizeHeaders(original);

    const baseTagRaw = getString(row, ["tag", "tag_equipamento"]); 
    const baseTag = baseTagRaw ? normalizeCode(baseTagRaw) : undefined;

    const numeroSerieRaw = getString(row, [
      "numero_serie",
      "numero_de_serie",
      "n_serie",
      "serie",
      "numeroserie",
    ]);

    if (!baseTag) {
      skipped++;
      console.warn("⚠️  Pulando linha (TAG ausente)");
      continue;
    }

    const tag = baseTag;

    const providedNumeroSerie = numeroSerieRaw && String(numeroSerieRaw).trim()
      ? String(numeroSerieRaw).trim()
      : undefined;

    if (providedNumeroSerie) {
      if (serialsSeenInFile.has(providedNumeroSerie)) {
        throw new Error(
          `Número de Série duplicado no arquivo: ${providedNumeroSerie}. ` +
            `Como o número de série não pode se repetir, corrija a planilha.`,
        );
      }
      serialsSeenInFile.add(providedNumeroSerie);
    }

    const baseAutoSerie = stableAutoSerial(
      [
        `tag=${tag}`,
        `nome=${getString(row, ["nome", "nome_equipamento", "descricao"]) ?? ""}`,
        `tipo=${getString(row, ["tipo", "tipo_equipamento", "tipo_do_equipamento"]) ?? ""}`,
        `modelo=${getString(row, ["modelo"]) ?? ""}`,
        `fabricante=${getString(row, ["fabricante", "marca"]) ?? ""}`,
        `polo=${getString(row, ["polo_id", "polo", "nome_polo", "local"]) ?? ""}`,
        `instalacao=${getString(row, ["instalacao_id", "instalacao", "nome_instalacao"]) ?? ""}`,
      ].join("|"),
    );

    let numeroSerie = providedNumeroSerie ?? baseAutoSerie;

    const nome =
      getString(row, ["nome", "nome_equipamento", "descricao", "descricacao"]) ??
      (tag ? `Equipamento ${tag}` : undefined);

    const tipo = getString(row, [
      "tipo",
      "tipo_equipamento",
      "tipo_do_equipamento",
    ]);

    if (!tag || !numeroSerie || !nome || !tipo) {
      skipped++;
      console.warn(
        `⚠️  Pulando linha (campos obrigatórios faltando): tag=${tag ?? ""} serie=${numeroSerie ?? ""} nome=${nome ?? ""} tipo=${tipo ?? ""}`,
      );
      continue;
    }

    const modelo = getString(row, ["modelo"]);
    const fabricante = getString(row, ["fabricante", "marca"]);
    const unidadeMedida = getString(row, ["unidade_medida", "unidade", "um"]);

    const faixaMinEquipamento = getNumber(row, ["faixa_min_equipamento", "faixa_min"]);
    const faixaMaxEquipamento = getNumber(row, ["faixa_max_equipamento", "faixa_max"]);

    const classificacao = getString(row, ["classificacao", "classe"]);
    const statusOperacional = getString(row, ["status_operacional", "statusoperacional"]);

    const poloId =
      (await resolveOrCreatePoloId(row, caches)) ?? defaultPolo.id;
    const instalacaoId =
      (await resolveOrCreateInstalacaoId(row, poloId, caches)) ??
      defaultInstalacao.id;

    // Numero de Série is treated as the unique identifier.
    // If it's missing, auto-generate one and ensure it doesn't collide.
    if (!providedNumeroSerie) {
      for (let i = 0; i <= 50; i++) {
        const candidateSerie = i === 0 ? numeroSerie : `${numeroSerie}-${i + 1}`;
        const found = await db.query.equipamentos.findFirst({
          where: eq(equipamentos.numeroSerie, candidateSerie),
        });
        if (!found) {
          numeroSerie = candidateSerie;
          break;
        }
      }
    }

    const existing = await db.query.equipamentos.findFirst({
      where: eq(equipamentos.numeroSerie, numeroSerie),
    });

    const baseData: any = {
      numeroSerie,
      tag,
      nome,
      tipo,
      modelo,
      fabricante,
      unidadeMedida,
      faixaMinEquipamento,
      faixaMaxEquipamento,
      instalacaoId,
      poloId,
      classificacao,
      statusOperacional: statusOperacional ?? "Em Operação",
      status: "ativo",
    };

    if (!existing) {
      await db.insert(equipamentos).values(baseData);
      inserted++;
      continue;
    }

    // Se encontrou por tag, aceita atualizar número de série.
    // Se encontrou por número de série, aceita atualizar tag.
    await db
      .update(equipamentos)
      .set(baseData)
      .where(eq(equipamentos.id, existing.id));
    updated++;
  }

  console.log(
    `✅ Import concluído: inseridos=${inserted} atualizados=${updated} pulados=${skipped}`,
  );
}

const arg = process.argv.slice(2)[0];
if (!arg) {
  console.error(
    "Uso: tsx server/scripts/import-equipamentos.ts <arquivo.xlsx|arquivo.csv>\n" +
      "Dica: o arquivo deve ter colunas como TAG, Numero Serie, Nome, Tipo (obrigatórias).",
  );
  process.exit(1);
}

importEquipamentos(arg)
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Falha ao importar equipamentos:", err);
    process.exit(1);
  });
