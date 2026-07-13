import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);

    // Remove "Relative Name" column
    const processedData = data.map((row: any) => {
      const newRow = { ...row };
      delete newRow['Relative Name'];
      return newRow;
    });

    // Sort by School/College
    const sortedData = processedData.sort((a: any, b: any) => {
      const schoolA = a['School  /  College'] || a['School/College'] || '';
      const schoolB = b['School  /  College'] || b['School/College'] || '';
      return String(schoolA).localeCompare(String(schoolB));
    });

    return NextResponse.json({
      data: sortedData,
      fileName: file.name,
      rowCount: sortedData.length,
    });
  } catch (error) {
    console.error('Error processing file:', error);
    return NextResponse.json(
      { error: 'Failed to process file' },
      { status: 500 }
    );
  }
}
