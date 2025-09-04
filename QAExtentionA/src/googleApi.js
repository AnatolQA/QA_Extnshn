// src/googleApi.js

export class GoogleApiClient {
    static SCOPES = [
        'https://www.googleapis.com/auth/spreadsheets',
        'https://www.googleapis.com/auth/drive.file',
        'https://www.googleapis.com/auth/documents'
    ].join(' ');

    static DISCOVERY_DOCS = [
        'https://sheets.googleapis.com/$discovery/rest?version=v4',
        'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest',
        'https://docs.googleapis.com/$discovery/rest?version=v1'
    ];

    constructor(apiKey, clientId) {
        this.apiKey = apiKey;
        this.clientId = clientId;
        this.gapiLoaded = false;
    }

    async init() {
        if (this.gapiLoaded) return;
        await new Promise((resolve, reject) => {
            gapi.load('client:auth2', async () => {
                try {
                    await gapi.client.init({
                        apiKey: this.apiKey,
                        clientId: this.clientId,
                        discoveryDocs: GoogleApiClient.DISCOVERY_DOCS,
                        scope: GoogleApiClient.SCOPES,
                    });
                    this.gapiLoaded = true;
                    resolve();
                } catch (e) {
                    reject(e);
                }
            });
        });
    }

    async signIn() {
        await gapi.auth2.getAuthInstance().signIn();
    }

    isSignedIn() {
        return gapi.auth2.getAuthInstance().isSignedIn.get();
    }

    // --- Google Sheets ---
    async readSheet(spreadsheetId, range) {
        const response = await gapi.client.sheets.spreadsheets.values.get({
            spreadsheetId,
            range,
        });
        return response.result.values;
    }

    async writeSheet(spreadsheetId, range, values) {
        await gapi.client.sheets.spreadsheets.values.update({
            spreadsheetId,
            range,
            valueInputOption: 'RAW',
            resource: { values },
        });
    }

    async appendRow(spreadsheetId, range, values) {
        await gapi.client.sheets.spreadsheets.values.append({
            spreadsheetId,
            range,
            valueInputOption: 'RAW',
            resource: { values: [values] },
        });
    }

    // --- Google Docs ---
    async createDoc(title) {
        const response = await gapi.client.docs.documents.create({ title });
        return response.result;
    }

    async readDoc(documentId) {
        const response = await gapi.client.docs.documents.get({ documentId });
        return response.result;
    }

    async appendTextToDoc(documentId, text) {
        await gapi.client.docs.documents.batchUpdate({
            documentId,
            requests: [{
                insertText: {
                    location: { index: 1 },
                    text
                }
            }]
        });
    }

    // --- Google Drive ---
    async uploadFileToDrive(name, mimeType, content) {
        const fileMetadata = { name };
        const media = {
            mimeType,
            body: content
        };
        const response = await gapi.client.drive.files.create({
            resource: fileMetadata,
            media,
            fields: 'id, webViewLink'
        });
        return response.result;
    }

    async getFileLink(fileId) {
        const response = await gapi.client.drive.files.get({
            fileId,
            fields: 'webViewLink'
        });
        return response.result.webViewLink;
    }
}