import { fakerRU } from '@faker-js/faker';

// Fallback to EN if RU lacks some specific locale features, but RU handles most stuff well.
const faker = fakerRU;

// To make it fully deterministic per row, we can optionally seed faker with rowIndex.
// But the prompt doesn't require deterministic generation on reload, just generation.
export function inferAndGenerateValue(columnName: string, rowIndex: number, allowEmpty: boolean): string | number {
    if (allowEmpty && Math.random() < 0.1) {
        return '';
    }

    const lowerCol = columnName.toLowerCase().trim();

    // Determine type by matching words
    if (lowerCol === 'id' || lowerCol === 'ид' || lowerCol === '№' || lowerCol.includes('identifier')) {
        return rowIndex + 1;
    }
    if (lowerCol.includes('fio') || lowerCol.includes('фио') || lowerCol.includes('имя') || lowerCol.includes('name') || lowerCol.includes('фамилия') || lowerCol.includes('отчество') || lowerCol.includes('author') || lowerCol.includes('автор')) {
        return faker.person.fullName();
    }
    if (lowerCol.includes('address') || lowerCol.includes('адрес') || lowerCol.includes('city') || lowerCol.includes('город') || lowerCol.includes('street') || lowerCol.includes('улица')) {
        return faker.location.streetAddress({ useFullAddress: true }).replace(/\n/g, ', ');
    }
    if (lowerCol.includes('sum') || lowerCol.includes('сумма') || lowerCol.includes('amount') || lowerCol.includes('price') || lowerCol.includes('цена') || lowerCol.includes('cost') || lowerCol.includes('стоимость')) {
        return faker.finance.amount({ min: 10, max: 100000, dec: 2 });
    }
    if (lowerCol.includes('count') || lowerCol.includes('количество') || lowerCol.includes('qty') || lowerCol.includes('quantity') || lowerCol.includes('кол-во') || lowerCol.includes('number')) {
        return faker.number.int({ min: 1, max: 10000 });
    }
    if (lowerCol.includes('date') || lowerCol.includes('дата')) {
        return faker.date.recent({ days: 365 }).toISOString().split('T')[0];
    }
    if (lowerCol.includes('time') || lowerCol.includes('время')) {
        return faker.date.recent().toISOString().split('T')[1].substring(0, 8);
    }
    if (lowerCol.includes('email') || lowerCol.includes('mail') || lowerCol.includes('почта')) {
        return faker.internet.email();
    }
    if (lowerCol.includes('phone') || lowerCol.includes('телефон') || lowerCol.includes('tel')) {
        return faker.phone.number();
    }
    if (lowerCol.includes('company') || lowerCol.includes('компания') || lowerCol.includes('org') || lowerCol.includes('орг')) {
        return faker.company.name();
    }
    if (lowerCol.includes('job') || lowerCol.includes('title') || lowerCol.includes('профессия') || lowerCol.includes('должность')) {
        return faker.person.jobTitle();
    }
    if (lowerCol.includes('description') || lowerCol.includes('описание') || lowerCol.includes('comment') || lowerCol.includes('комментарий')) {
        return faker.lorem.sentence();
    }
    if (lowerCol.includes('status') || lowerCol.includes('статус')) {
        const statuses = ['Active', 'Inactive', 'Pending', 'Completed', 'Cancelled'];
        return statuses[faker.number.int({ min: 0, max: statuses.length - 1 })];
    }
    if (lowerCol.includes('bool') || lowerCol.includes('flag') || lowerCol.includes('флаг') || lowerCol.includes('is_') || lowerCol.includes('has_')) {
        return faker.datatype.boolean() ? 'true' : 'false';
    }

    // fallback
    return faker.lorem.word();
}

function escapeCSVField(val: string | number, delimiter: string): string {
    const strVal = String(val);
    // If the string contains the delimiter, double quotes, or newlines, wrap in quotes and escape internal quotes
    if (strVal.includes(delimiter) || strVal.includes('"') || strVal.includes('\n')) {
        return `"${strVal.replace(/"/g, '""')}"`;
    }
    return strVal;
}

export async function generateCSV(
    columnNames: string[],
    rowCount: number,
    delimiter: string,
    allowEmpty: boolean,
    onProgress: (progress: number) => void
): Promise<Blob> {
    const CHUNK_SIZE = 5000;
    const chunks: string[] = [];

    // Add BOM for Excel UTF-8 compatibility
    chunks.push('\uFEFF');

    // Header
    const escapedHeaders = columnNames.map(col => escapeCSVField(col.trim(), delimiter));
    chunks.push(escapedHeaders.join(delimiter) + '\n');

    for (let i = 0; i < rowCount; i += CHUNK_SIZE) {
        let chunkStr = '';
        const limit = Math.min(i + CHUNK_SIZE, rowCount);

        for (let j = i; j < limit; j++) {
            const row = columnNames.map(col => {
                const val = inferAndGenerateValue(col, j, allowEmpty);
                return escapeCSVField(val, delimiter);
            });
            chunkStr += row.join(delimiter) + '\n';
        }
        chunks.push(chunkStr);

        const progress = Math.round((limit / rowCount) * 100);
        onProgress(progress);
        // Yield to main thread
        await new Promise(resolve => setTimeout(resolve, 0));
    }

    return new Blob(chunks, { type: 'text/csv;charset=utf-8;' });
}

export function generatePreviewData(columnNames: string[], allowEmpty: boolean, rowCount: number): Record<string, string | number>[] {
    const PREVIEW_LIMIT = Math.min(100, rowCount);
    const data: Record<string, string | number>[] = [];

    for (let i = 0; i < PREVIEW_LIMIT; i++) {
        const row: Record<string, string | number> = {};
        columnNames.forEach(col => {
            const trimmed = col.trim();
            if (trimmed) {
                row[trimmed] = inferAndGenerateValue(trimmed, i, allowEmpty);
            }
        });
        data.push(row);
    }
    return data;
}