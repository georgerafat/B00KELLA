import 'dotenv/config';

import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import xlsx from 'xlsx';

import { connectToDatabase } from '../config/db.js';
import Book from '../models/Book.js';

const __filename = fileURLToPath(
    import.meta.url);
const __dirname = path.dirname(__filename);

const excelPath = path.resolve(__dirname, '../../data/Bookella_Data.xlsx');

async function run() {
    try {
        await connectToDatabase(process.env.MONGO_URI);
        const wb = xlsx.readFile(excelPath);
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = xlsx.utils.sheet_to_json(ws);

        const docs = json.map((row) => ({
            title: String(row.title || row.Title || '').trim(),
            author: String(row.author || row.Author || '').trim(),
            category: String(row.category || row.Category || 'General').trim(),
            price: Number(row.price || row.Price || 0),
            stock: Number(row.stock || row.Stock || 0),
            coverImageURL: String(row.coverImageURL || row.Cover || row.Image || '')
        }));

        const filtered = docs.filter((d) => d.title && d.author);
        if (filtered.length === 0) {
            console.log('No valid rows found in Excel.');
            process.exit(0);
        }

        await Book.deleteMany({});
        await Book.insertMany(filtered);
        console.log('Books inserted successfully');
        await mongoose.connection.close();
        process.exit(0);
    } catch (err) {
        console.error('Seed failed', err);
        process.exit(1);
    }
}

run();