/**
 * Apps Script da planilha "Funil de Prospecção - Sites PJ - Thiago Barreto".
 * Recebe da rota /api/leads-parciais do thbarreto.com.br e grava na aba "Leads parciais".
 *
 * Instalação (uma vez, logado como dono da planilha):
 * 1. Na planilha: Extensões > Apps Script. Apague o conteúdo e cole este arquivo.
 * 2. Configurações do projeto (engrenagem) > Propriedades do script > Adicionar: LEADS_SECRET = (o mesmo valor de
 *    LEADS_SHEET_WEBHOOK_SECRET na Vercel).
 * 3. Implantar > Nova implantação > tipo "App da Web". Executar como: Eu. Quem pode acessar: Qualquer pessoa.
 *    Autorize o acesso à planilha quando o Google pedir.
 * 4. Copie a URL do App da Web (termina em /exec) para LEADS_SHEET_WEBHOOK_URL na Vercel.
 */
var SHEET = 'Leads parciais';
var HEADER = ['Data/Hora', 'Nome', 'Telefone', 'Tipo de projeto', 'Origem', 'Resumo', 'Status', 'Lead ID'];

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

/** Texto que começa com "=" viraria fórmula mesmo em célula de texto: o apóstrofo guarda como texto. */
function safe(value) {
  var t = String(value);
  return t.charAt(0) === '=' ? "'" + t : t;
}

function sheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById('16jysii_DBfS6M0tmAVNXRIhvxLk0m-kxef6mRyQLG0M');
  var sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.getRange(1, 1, 1, HEADER.length).setValues([HEADER]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function doPost(e) {
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, error: 'json' });
  }
  var secret = PropertiesService.getScriptProperties().getProperty('LEADS_SECRET') || '';
  if (!secret || data.secret !== secret) return reply({ ok: false, error: 'secret' });

  var id = String(data.id || '');
  var nome = String(data.nome || '').trim();
  if (!/^[A-Za-z0-9-]{8,64}$/.test(id) || nome.length < 2) return reply({ ok: false, error: 'dados' });
  var status = data.status === 'completo' ? 'completo' : 'parcial';

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = sheet();
    var found = sh.getRange('H:H').createTextFinder(id).matchEntireCell(true).findNext();
    var row = found ? found.getRow() : sh.getLastRow() + 1;
    var current = found ? sh.getRange(row, 1, 1, HEADER.length).getValues()[0] : null;
    // Quem já enviou continua "completo" mesmo que chegue um parcial atrasado.
    if (current && current[6] === 'completo') status = 'completo';
    var when = current && current[0] ? current[0] : Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss');
    var keep = function (value, i) { return value ? safe(value) : current ? current[i] : ''; };
    var values = [[when, safe(nome), keep(data.telefone, 2), keep(data.tipo, 3), keep(data.origem, 4), keep(data.resumo, 5), status, id]];
    // Texto puro: nada vira fórmula ou número (telefone "+55 ..." e textos começando com "=").
    sh.getRange(row, 1, 1, HEADER.length).setNumberFormat('@').setValues(values);
    return reply({ ok: true, row: row, status: status });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return reply({ ok: true, service: 'leads-parciais' });
}
