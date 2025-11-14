import fs from 'fs/promises';
import path from 'path';
import puppeteer from 'puppeteer';
import handlebars from 'handlebars';
import { Decimal } from 'decimal.js';

// --- Handlebars Helpers ---
handlebars.registerHelper('formatCurrency', (amount) => {
    return new Decimal(amount).toFixed(2);
});

handlebars.registerHelper('formatDate', (date) => {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
});

handlebars.registerHelper('multiply', (a, b) => {
    return new Decimal(a).times(b).toFixed(2);
});
// --- End Handlebars Helpers ---


export class PdfService {
    private templatePath: string;
    private template: handlebars.TemplateDelegate<any>;

    constructor() {
        this.templatePath = path.join(__dirname, '../templates', 'invoice.template.html');
        this.template = handlebars.compile(''); // will be loaded in init
    }

    async init() {
        try {
            const templateHtml = await fs.readFile(this.templatePath, 'utf-8');
            this.template = handlebars.compile(templateHtml);
            console.log('Invoice template loaded and compiled.');
        } catch (error) {
            console.error('Failed to load or compile invoice template:', error);
            throw error;
        }
    }

    async generateInvoicePdf(saleData: any): Promise<Buffer> {
        // 1. Prepare data for the template
        const templateData = {
            ...saleData,
            invoiceDate: new Date().toLocaleDateString('en-US'),
            client: saleData.client,
            sale: saleData,
        };

        // 2. Render the HTML
        const html = this.template(templateData);

        // 3. Launch Puppeteer and generate PDF
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'] // Important for running in Docker/Linux
        });
        const page = await browser.newPage();

        await page.setContent(html, { waitUntil: 'networkidle0' });

        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '20px',
                right: '20px',
                bottom: '20px',
                left: '20px',
            },
        });

        await browser.close();
        return pdfBuffer;
    }
}

// Singleton instance
const pdfService = new PdfService();
export default pdfService;
