import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// SQLite schema mirror for local development.
// Intentionally keeps table/column NAMES aligned with the Postgres schema.
// Types are mapped to SQLite-friendly primitives (text/integer/real).

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const polos = sqliteTable("polos", {
  id: integer("polo_id").primaryKey({ autoIncrement: true }),
  nome: text("nome_polo").notNull(),
  sigla: text("sigla_polo").notNull(),
  diretoria: text("diretoria"),
  empresa: text("empresa"),
  cnpj: text("cnpj"),
  status: text("status"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const campos = sqliteTable("campos", {
  id: integer("campo_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").notNull().references(() => polos.id),
  nome: text("nome_campo").notNull(),
  sigla: text("sigla_campo").notNull(),
  diretoria: text("diretoria"),
  empresa: text("empresa"),
  cnpj: text("cnpj"),
  status: text("status"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const instalacoes = sqliteTable("instalacoes", {
  id: integer("instalacao_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").notNull().references(() => polos.id),
  campoId: integer("campo_id").references(() => campos.id),
  nome: text("nome_instalacao").notNull(),
  sigla: text("sigla_instalacao").notNull(),
  tipo: text("tipo_instalacao"),
  situacao: text("situacao"),
  ambiente: text("ambiente"),
  laminaAgua: real("lamina_agua"),
  estado: text("estado"),
  cidade: text("cidade"),
  operadora: text("operadora"),
  capacidadePetroleo: real("capacidade_petroleo"),
  capacidadeGas: real("capacidade_gas"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  status: text("status"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const equipamentos = sqliteTable("equipamentos", {
  id: integer("equipamento_id").primaryKey({ autoIncrement: true }),
  numeroSerie: text("numero_serie").notNull(),
  tag: text("tag_equipamento").notNull(),
  nome: text("nome_equipamento").notNull(),
  tipo: text("tipo_equipamento").notNull(),
  modelo: text("modelo"),
  fabricante: text("fabricante"),
  unidadeMedida: text("unidade_medida"),
  resolucao: text("resolucao"),
  faixaMinEquipamento: real("faixa_min_equipamento"),
  faixaMaxEquipamento: real("faixa_max_equipamento"),
  faixaMinPam: real("faixa_min_pam"),
  faixaMaxPam: real("faixa_max_pam"),
  faixaMinCalibrada: real("faixa_min_calibrada"),
  faixaMaxCalibrada: real("faixa_max_calibrada"),
  condicoesAmbientaisOperacao: text("condicoes_ambientais_operacao"),
  softwareVersao: text("software_versao"),
  instalacaoId: integer("instalacao_id").notNull().references(() => instalacoes.id),
  poloId: integer("polo_id").notNull().references(() => polos.id),
  classificacao: text("classificacao"),
  frequenciaCalibracao: integer("frequencia_calibracao_anp"),
  ativoMxm: text("ativo_mxm"),
  planoManutencao: text("plano_manutencao_mxm"),
  criterioAceitacao: text("criterio_aceitacao"),
  erroMaximoAdmissivel: real("erro_maximo_admissivel"),
  statusOperacional: text("status_operacional"),
  status: text("status_equipamento"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const pontosMedicao = sqliteTable("pontos_medicao", {
  id: integer("ponto_medicao_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").notNull().references(() => polos.id),
  instalacaoId: integer("instalacao_id").notNull().references(() => instalacoes.id),
  tag: text("tag_ponto_medicao").notNull(),
  nome: text("nome_ponto_medicao").notNull(),
  classificacao: text("classificacao"),
  localizacao: text("localizacao"),
  tipoMedidorPrimario: text("tipo_medidor_primario"),
  numeroSeriePrimario: text("numero_serie_primario"),
  tagEquipamentoPrimario: text("tag_equipamento_primario"),
  calibracaoPrimarioValida: text("calibracao_primario_valida"),
  statusMetrologicoPrimario: text("status_metrologico_primario"),
  numeroSerieTrechoReto: text("numero_serie_trecho_reto"),
  tagTrechoReto: text("tag_trecho_reto"),
  calibracaoTrechoValida: text("calibracao_trecho_valida"),
  statusMetrologicoTrecho: text("status_metrologico_trecho"),
  numeroSeriePressao: text("numero_serie_pressao"),
  tagEquipamentoPressao: text("tag_equipamento_pressao"),
  calibracaoPressaoValida: text("calibracao_pressao_valida"),
  statusMetrologicoPressao: text("status_metrologico_pressao"),
  numeroSerieTemperatura: text("numero_serie_temperatura"),
  tagEquipamentoTemperatura: text("tag_equipamento_temperatura"),
  calibracaoTemperaturaValida: text("calibracao_temperatura_valida"),
  statusMetrologicoTemperatura: text("status_metrologico_temperatura"),
  numeroSerieDensidade: text("numero_serie_densidade"),
  tagEquipamentoDensidade: text("tag_equipamento_densidade"),
  calibracaoDensidadeValida: text("calibracao_densidade_valida"),
  statusMetrologicoDensidade: text("status_metrologico_densidade"),
  numeroSerieVazao: text("numero_serie_vazao"),
  tagEquipamentoVazao: text("tag_equipamento_vazao"),
  calibracaoVazaoValida: text("calibracao_vazao_valida"),
  statusMetrologicoVazao: text("status_metrologico_vazao"),
  status: text("status"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const planoCalibracoes = sqliteTable("plano_calibracao", {
  id: integer("calibracao_id").primaryKey({ autoIncrement: true }),
  equipamentoId: integer("equipamento_id").notNull().references(() => equipamentos.id),
  dataUltimaCalibracão: text("data_ultima_calibracao"),
  dataProximaCalibracão: text("data_proxima_calibracao"),
  diasParaVencer: integer("dias_para_vencer"),
  statusCalibracao: text("status_calibracao"),
  certificadoCalibracão: text("certificado_calibracao"),
  laboratorio: text("laboratorio"),
  responsavelTecnico: text("responsavel_tecnico"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const certificadosCalibração = sqliteTable("certificados_calibracao", {
  id: integer("certificado_id").primaryKey({ autoIncrement: true }),
  equipamentoId: integer("equipamento_id").notNull().references(() => equipamentos.id),

  // Informações do certificado
  numeroCertificado: text("numero_certificado").notNull(),
  revisaoCertificado: text("revisao_certificado"),
  dataCertificado: text("data_certificado").notNull(),
  statusCertificado: text("status_certificado").notNull().default("valido"),
  certificadoPath: text("certificado_path"),

  // Periodicidade e regulamentação
  periodicidadeCalibracao: integer("periodicidade_calibracao_anp"),

  // Laboratório e responsáveis
  laboratorio: text("laboratorio"),
  responsavelTecnico: text("responsavel_tecnico"),

  // Resultados da calibração
  resultadoCalibracao: text("resultado_calibracao"),
  incertezaExpandida: real("incerteza_expandida"),
  analiseCriticaResultados: text("analise_critica_resultados"),

  // Observações
  observacoes: text("observacoes"),

  // Ordem do certificado (último = 1, penúltimo = 2, ...)
  ordemCertificado: integer("ordem_certificado").notNull().default(1),

  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const execucaoCalibracoes = sqliteTable("execucao_calibracoes", {
  id: integer("execucao_id").primaryKey({ autoIncrement: true }),
  equipamentoId: integer("equipamento_id").notNull().references(() => equipamentos.id),

  // Informações específicas de calibração (não duplicadas)
  aplicabilidade: text("aplicabilidade"),
  fluido: text("fluido"),
  pontoMedicao: text("ponto_medicao"),
  localCalibracao: text("local_calibracao"),
  diasParaAlertar: integer("dias_para_alertar"),
  frequenciaCalibracaoMeses: integer("frequencia_calibracao_meses"),

  // Último certificado - dados básicos
  numeroUltimoCertificado: text("numero_ultimo_certificado"),
  revisaoUltimoCertificado: text("revisao_ultimo_certificado"),
  dataUltimoCertificado: text("data_ultimo_certificado"),
  dataEmissaoUltimo: text("data_emissao_ultimo"),
  statusUltimoCertificado: text("status_ultimo_certificado"),
  certificadoUltimoPath: text("certificado_ultimo_path"),

  // Último certificado - dados técnicos
  laboratorioUltimo: text("laboratorio_ultimo"),
  incertezaCalibracaoUltimo: real("incerteza_calibracao_ultimo"),
  erroMaximoAdmissivelCalibracaoUltimo: real("erro_maximo_admissivel_calibracao_ultimo"),
  incertezaLimiteAnpUltimo: real("incerteza_limite_anp_ultimo"),
  erroMaximoAdmissivelAnpUltimo: real("erro_maximo_admissivel_anp_ultimo"),
  observacaoUltimo: text("observacao_ultimo"),
  meterFactorUltimo: real("meter_factor_ultimo"),
  variacaoMfPercentUltimo: real("variacao_mf_percent_ultimo"),
  kFactorUltimo: real("k_factor_ultimo"),
  ajusteUltimo: integer("ajuste_ultimo", { mode: "boolean" }),
  erroMaximoAdmissivelUltimo: real("erro_maximo_admissivel_ultimo"),
  fatorCorrecaoTemperaturaUltimo: real("fator_correcao_temperatura_ultimo"),
  fatorCorrecaoPressaoUltimo: real("fator_correcao_pressao_ultimo"),
  ajusteLinearidadeUltimo: real("ajuste_linearidade_ultimo"),
  repetibilidadeUltimo: real("repetibilidade_ultimo"),
  temperaturaCalibracao1Ultimo: real("temperatura_calibracao_1_ultimo"),
  temperaturaCalibracao2Ultimo: real("temperatura_calibracao_2_ultimo"),
  temperaturaCalibracao3Ultimo: real("temperatura_calibracao_3_ultimo"),
  pressaoCalibracao1Ultimo: real("pressao_calibracao_1_ultimo"),
  pressaoCalibracao2Ultimo: real("pressao_calibracao_2_ultimo"),
  pressaoCalibracao3Ultimo: real("pressao_calibracao_3_ultimo"),
  faixaMedicaoMinimaUltimo: real("faixa_medicao_minima_ultimo"),
  faixaMedicaoMaximaUltimo: real("faixa_medicao_maxima_ultimo"),
  densidadeFluidoUltimo: real("densidade_fluido_ultimo"),

  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const historicoCalibracoes = sqliteTable("historico_calibracoes", {
  id: integer("historico_id").primaryKey({ autoIncrement: true }),
  equipamentoId: integer("equipamento_id").notNull().references(() => equipamentos.id),
  poloId: integer("polo_id").notNull().references(() => polos.id),
  data: text("data"),
  tipo: text("tipo"),
  descricao: text("descricao"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
});

export const calendarioCalibracoes = sqliteTable("calendario_calibracoes", {
  id: integer("calendario_id").primaryKey({ autoIncrement: true }),
  equipamentoId: integer("equipamento_id").notNull().references(() => equipamentos.id),
  tagPontoMedicao: text("tag_ponto_medicao"),
  nomePontoMedicao: text("nome_ponto_medicao"),
  classificacao: text("classificacao"),
  tipoCalibracao: text("tipo_calibracao"),
  motivo: text("motivo"),
  laboratorio: text("laboratorio"),
  previsaoCalibracao: text("previsao_calibracao"),
  vencimentoCalibracao: text("vencimento_calibracao"),
  solicitacaoFeitaEm: text("solicitacao_feita_em"),
  envioEquipamentoEm: text("envio_equipamento_em"),
  chegouLaboratorioEm: text("chegou_laboratorio_em"),
  calibracaoFinalizadaEm: text("calibracao_finalizada_em"),
  equipamentoRecebidoEmpresaEm: text("equipamento_recebido_empresa_em"),
  dataRetornoUnidade: text("data_retorno_unidade"),
  dataInstalacao: text("data_instalacao"),
  observacao: text("observacao"),
  certificadoPath: text("certificado_path"),
  status: text("status"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const cadastroPocos = sqliteTable("cadastro_poco", {
  id: integer("poco_id").primaryKey({ autoIncrement: true }),
  codigo: text("codigo_poco").notNull(),
  poloId: integer("polo_id").notNull().references(() => polos.id),
  instalacaoId: integer("instalacao_id").notNull().references(() => instalacoes.id),
  nome: text("nome_poco").notNull(),
  tipo: text("tipo_poco"),
  codigoAnp: text("codigo_anp").notNull(),
  frequenciaTesteDias: integer("frequencia_teste_dias"),
  status: text("status_poco"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const testesPocos = sqliteTable("teste_poco", {
  id: integer("teste_id").primaryKey({ autoIncrement: true }),
  pocoId: integer("poco_id").notNull().references(() => cadastroPocos.id),
  poloId: integer("polo_id").references(() => polos.id),
  instalacaoId: integer("instalacao_id").references(() => instalacoes.id),
  dataTeste: text("data_teste").notNull(),
  tipoTeste: text("tipo_teste").notNull(),
  dataPrevistoProximoTeste: text("data_previsto_proximo_teste"),
  numeroBoletimTeste: text("numero_boletim_teste"),
  tagMedidorOleo: text("tag_medidor_oleo"),
  vazaoOleo: real("vazao_oleo"),
  vazaoGas: real("vazao_gas"),
  vazaoAgua: real("vazao_agua"),
  bsw: real("bsw"),
  rgo: real("rgo"),
  resultadoTeste: text("resultado_teste"),
  dataAtualizacaoPotencial: text("data_atualizacao_potencial"),
  arquivoBtpPath: text("arquivo_btp_path"),
  ehUltimoTeste: integer("eh_ultimo_teste", { mode: "boolean" }),
  periodicidadeTeste: integer("periodicidade_teste"),
  responsavelTeste: text("responsavel_teste"),
  statusTeste: text("status_teste"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
});

export const placasOrificio = sqliteTable("placas_orificio", {
  id: integer("placa_id").primaryKey({ autoIncrement: true }),
  equipamentoId: integer("equipamento_id").references(() => equipamentos.id),
  poloId: integer("polo_id").references(() => polos.id),
  numeroSerie: text("numero_serie"),
  tag: text("tag"),
  diametroOrificio: real("diametro_orificio"),
  diametroTubo: real("diametro_tubo"),
  material: text("material"),
  norma: text("norma"),
  status: text("status"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const trechosRetos = sqliteTable("trechos_retos", {
  id: integer("trecho_id").primaryKey({ autoIncrement: true }),
  equipamentoId: integer("equipamento_id").references(() => equipamentos.id),
  poloId: integer("polo_id").references(() => polos.id),
  numeroSerie: text("numero_serie"),
  tag: text("tag"),
  comprimento: real("comprimento"),
  diametro: real("diametro"),
  material: text("material"),
  norma: text("norma"),
  status: text("status"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const medidoresPrimarios = sqliteTable("medidores_primarios", {
  id: integer("medidor_id").primaryKey({ autoIncrement: true }),
  equipamentoId: integer("equipamento_id").references(() => equipamentos.id),
  poloId: integer("polo_id").references(() => polos.id),
  numeroSerie: text("numero_serie"),
  tag: text("tag"),
  tipo: text("tipo"),
  fabricante: text("fabricante"),
  modelo: text("modelo"),
  faixaMin: real("faixa_min"),
  faixaMax: real("faixa_max"),
  status: text("status"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const gestaoCilindros = sqliteTable("gestao_cilindros", {
  id: integer("cilindro_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").notNull().references(() => polos.id),
  instalacaoId: integer("instalacao_id").notNull().references(() => instalacoes.id),
  pocosTeste: text("pocos_teste"),
  quantidadeCilindros: integer("quantidade_cilindros"),
  dataSolicitacaoCilindros: text("data_solicitacao_cilindros"),
  dataRecebimentoCilindrosBase: text("data_recebimento_cilindros_base"),
  dataRecebimentoCilindrosUnidade: text("data_recebimento_cilindros_unidade"),
  dataDesembarqueCilindro: text("data_desembarque_cilindro"),
  dataRecebimentoLaboratorio: text("data_recebimento_laboratorio"),
  observacao: text("observacao"),
  status: text("status"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const analisesFisicoQuimicasGenerica = sqliteTable("analises_fq_generica", {
  id: integer("analise_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").references(() => polos.id),
  pocoId: integer("poco_id").references(() => cadastroPocos.id),
  data: text("data_analise"),
  parametros: text("parametros"),
  resultados: text("resultados"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
});

export const analisesCromatografia = sqliteTable("analises_cromatografia", {
  id: integer("analise_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").references(() => polos.id),
  pocoId: integer("poco_id").references(() => cadastroPocos.id),
  data: text("data_analise"),
  composicao: text("composicao"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
});

export const analisesPvt = sqliteTable("analises_pvt", {
  id: integer("analise_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").references(() => polos.id),
  pocoId: integer("poco_id").references(() => cadastroPocos.id),
  data: text("data_analise"),
  resultados: text("resultados"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
});

export const planoColetas = sqliteTable("plano_coleta", {
  id: integer("coleta_id").primaryKey({ autoIncrement: true }),
  pontoMedicaoId: integer("ponto_medicao_id").notNull().references(() => pontosMedicao.id),
  dataEmbarque: text("data_embarque"),
  dataDesembarque: text("data_desembarque"),
  validadoOperacao: integer("validado_operacao", { mode: "boolean" }),
  validadoLaboratorio: integer("validado_laboratorio", { mode: "boolean" }),
  cilindrosDisponiveis: integer("cilindros_disponiveis", { mode: "boolean" }),
  embarqueAgendado: integer("embarque_agendado", { mode: "boolean" }),
  embarqueRealizado: integer("embarque_realizado", { mode: "boolean" }),
  coletaRealizada: integer("coleta_realizada", { mode: "boolean" }),
  resultadoEmitido: integer("resultado_emitido", { mode: "boolean" }),
  dataRealEmbarque: text("data_real_embarque"),
  observacoes: text("observacoes"),
  status: text("status"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const analisesQuimicas = sqliteTable("analise_quimica", {
  id: integer("analise_quimica_id").primaryKey({ autoIncrement: true }),
  pocoId: integer("poco_id").notNull().references(() => cadastroPocos.id),
  poloId: integer("polo_id").notNull().references(() => polos.id),
  data: text("data_analise"),
  tipo: text("tipo"),
  resultados: text("resultados"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
});

export const valvulas = sqliteTable("valvulas", {
  id: integer("valvula_id").primaryKey({ autoIncrement: true }),
  equipamentoId: integer("equipamento_id").references(() => equipamentos.id),
  numeroSerie: text("numero_serie").notNull(),
  tagValvula: text("tag_valvula").notNull(),
  tipoValvula: text("tipo_valvula"),
  fabricante: text("fabricante"),
  modelo: text("modelo"),
  poloId: integer("polo_id").references(() => polos.id),
  instalacaoId: integer("instalacao_id").references(() => instalacoes.id),
  pontoInstalacaoId: integer("ponto_instalacao_id").references(() => pontosMedicao.id),
  localInstalacao: text("local_instalacao"),
  classificacao: text("classificacao"),
  finalidadeSistema: text("finalidade_sistema"),
  classePressaoDiametro: text("classe_pressao_diametro"),
  diametroNominal: real("diametro_nominal"),
  dataUltimoTeste: text("data_ultimo_teste"),
  resultadoUltimoTeste: text("resultado_ultimo_teste"),
  periodicidadeTeste: integer("periodicidade_teste"),
  dataPrevistaProximoTeste: text("data_prevista_proximo_teste"),
  relatorioEstanqueidadePath: text("relatorio_estanqueidade_path"),
  statusOperacional: text("status_operacional"),
  observacao: text("observacao"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const controleIncertezas = sqliteTable("controle_incertezas", {
  id: integer("incerteza_id").primaryKey({ autoIncrement: true }),
  pontoMedicaoId: integer("ponto_medicao_id").notNull().references(() => pontosMedicao.id),
  poloId: integer("polo_id").references(() => polos.id),
  instalacaoId: integer("instalacao_id").references(() => instalacoes.id),
  tagPontoInstalacao: text("tag_ponto_instalacao"),

  // Identificação
  dataExecucao: text("data_execucao").notNull(),
  numeroCertificado: text("numero_certificado"),

  // Valores de incerteza
  vazaoVolumetrica: real("vazao_volumetrica"),
  incertezaExpandida: real("incerteza_expandida"),
  incertezaExpandidaRelativa: real("incerteza_expandida_relativa"),
  criterioAceitacao: real("criterio_aceitacao"),
  classificacao: text("classificacao"),
  resultado: text("resultado"),
  observacao: text("observacao"),
  relatorioIncertezaPath: text("relatorio_incerteza_path"),

  // Status e validação
  status: text("status").notNull().default("pendente"),
  conformeLimite: integer("conforme_limite", { mode: "boolean" }).default(false),

  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const incertezaLimites = sqliteTable("incerteza_limite", {
  id: integer("limite_id").primaryKey({ autoIncrement: true }),
  fluido: text("fluido").notNull(),
  classificacao: text("classificacao").notNull(),
  aplicacao: text("aplicacao"),

  // Limites
  limitePercentual: real("limite_percentual").notNull(),
  normaReferencia: text("norma_referencia"),
  observacoes: text("observacoes"),
  ativo: integer("ativo", { mode: "boolean" }).default(true),

  createdAt: text("created_at"),
});

export const sistemaNotificacoes = sqliteTable("sistema_notificacoes", {
  id: integer("notificacao_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").references(() => polos.id),
  tipo: text("tipo"),
  titulo: text("titulo"),
  mensagem: text("mensagem"),
  lida: integer("lida", { mode: "boolean" }),
  createdAt: text("created_at"),
});

export const lacresFisicos = sqliteTable("lacres_fisicos", {
  id: integer("lacre_fisico_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").references(() => polos.id),
  codigo: text("codigo"),
  status: text("status"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const lacresEletronicos = sqliteTable("lacres_eletronicos", {
  id: integer("lacre_eletronico_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").references(() => polos.id),
  codigo: text("codigo"),
  status: text("status"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
  updatedAt: text("updated_at"),
});

export const controleLacres = sqliteTable("controle_lacres", {
  id: integer("controle_lacre_id").primaryKey({ autoIncrement: true }),
  poloId: integer("polo_id").references(() => polos.id),
  lacreFisicoId: integer("lacre_fisico_id").references(() => lacresFisicos.id),
  lacreEletronicoId: integer("lacre_eletronico_id").references(() => lacresEletronicos.id),
  equipamentoId: integer("equipamento_id").references(() => equipamentos.id),
  data: text("data"),
  acao: text("acao"),
  observacoes: text("observacoes"),
  createdAt: text("created_at"),
});
