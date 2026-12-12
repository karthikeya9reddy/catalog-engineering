export const fileContent={
  "csv-merger": {
    "title": "CSV Merger",
    "description": "Append two CSV files with exactly matching header sets. Preserve original row order and repeated identifiers.",
    "example": "Append two CSV files with exactly matching header sets. Preserve original row order and repeated identifiers."
  },
  "csv-splitter": {
    "title": "CSV Splitter",
    "description": "Split a CSV into bounded parts, optionally preserving contiguous groups.",
    "example": "Split a CSV into bounded parts, optionally preserving contiguous groups."
  },
  "csv-column-mapper": {
    "title": "CSV Column Mapper",
    "description": "Explicitly rename and reorder columns without dropping data.",
    "example": "Explicitly rename and reorder columns without dropping data."
  },
  "csv-to-excel": {
    "title": "CSV to Excel Converter",
    "description": "Convert one CSV to a text-only XLSX workbook with independent round-trip verification.",
    "example": "Convert one CSV to a text-only XLSX workbook with independent round-trip verification."
  }
} as const;
export type FileToolId=keyof typeof fileContent;
export const fileToolIds=Object.keys(fileContent) as FileToolId[];

export const OPERATIONS_ENABLED=process.env.NEXT_PUBLIC_CE_OPERATIONS==='true';
export const FILE_UTILITIES_ENABLED=OPERATIONS_ENABLED&&process.env.NEXT_PUBLIC_CE_FILE_UTILITIES==='true';
