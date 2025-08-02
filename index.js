const qrcode = require('qrcode-terminal');
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const fs = require('fs');
const { google } = require('googleapis');
const moment = require('moment');

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('qr', qr => qrcode.generate(qr, { small: true }));
client.on('ready', () => console.log('✅ Robô Jurídico da Dra. Jaci Soares está online!'));

client.on('message', async msg => {
    const nome = msg._data.notifyName || "cliente";
    const texto = msg.body.trim();
    const saudacao = getSaudacao();

    if (texto === "1") {
        msg.reply(`${saudacao} ${nome}, você escolheu atendimento sobre *Aposentadoria*.
Deseja enviar seus documentos para análise?
Responda com:
1 - Sim
2 - Não`);
    } else if (texto === "1.1") {
        msg.reply("📄 Envie os seguintes documentos: RG, CPF, Comprovante de residência e CNIS.

Digite seu nome, idade e cidade.");
    } else if (texto === "2") {
        msg.reply(`${saudacao} ${nome}, você escolheu *INSS Negado*. Deseja enviar os documentos para análise?
Responda:
1 - Sim
2 - Não`);
    } else if (texto === "3") {
        msg.reply(`${saudacao} ${nome}, você escolheu *Direito Trabalhista*. Deseja enviar documentos para análise?
Responda:
1 - Sim
2 - Não`);
    } else if (texto === "4") {
        msg.reply(`${saudacao} ${nome}, você escolheu *Direito de Família*. Deseja enviar documentos para análise?
Responda:
1 - Sim
2 - Não`);
    } else if (texto === "5") {
        msg.reply(`${saudacao} ${nome}, você escolheu *Consultas Jurídicas*. Em que posso te ajudar?`);
    } else if (texto.includes("nome") || texto.includes("idade") || texto.includes("cidade")) {
        salvarNoSheets(nome, msg.from, texto);
        msg.reply("✅ Dados recebidos!
Vamos analisar o mais rápido possível e lhe dá uma resposta.");
    } else {
        msg.reply(`${saudacao} ${nome} 👩‍⚖️ Seja bem-vindo ao atendimento da Dra. Jaci Soares.

Digite o número correspondente à área que deseja:

1 - Aposentadoria
2 - INSS Negado
3 - Direito Trabalhista
4 - Direito de Família
5 - Consultas Jurídicas`);
    }
});

function getSaudacao() {
    const hora = moment().hour();
    if (hora < 12) return "🌅 Bom dia";
    if (hora < 18) return "🌇 Boa tarde";
    return "🌃 Boa noite";
}

async function salvarNoSheets(nome, numero, texto) {
    const auth = new google.auth.GoogleAuth({
        keyFile: './credentials.json',
        scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });

    const clientAuth = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: clientAuth });

    const spreadsheetId = '1yZRVzVcIKhQwsXoxNZFQ9R-qPh-btrLYEPW8j29nZzc';

    await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: "Atendimentos!A1",
        valueInputOption: "RAW",
        insertDataOption: "INSERT_ROWS",
        resource: {
            values: [[nome, numero, texto, new Date().toLocaleString()]]
        }
    });
}

client.initialize();