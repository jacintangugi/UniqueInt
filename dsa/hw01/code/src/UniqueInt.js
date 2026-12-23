'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

// The assignment constrains values to -1023 through 1023. A fixed boolean
// table keeps auxiliary storage small and avoids built-in sorting or sets.
const MIN_VALUE = -1023;
const MAX_VALUE = 1023;
const VALUE_COUNT = MAX_VALUE - MIN_VALUE + 1;

function processFile(inputFilePath, outputFilePath) {
  const memoryBefore = process.memoryUsage().heapUsed;
  const start = performance.now();
  const text = fs.readFileSync(inputFilePath, 'utf8');
  const seen = new Array(VALUE_COUNT);
  for (let index = 0; index < VALUE_COUNT; index += 1) seen[index] = false;
  let validLineCount = 0;
  let lineStart = 0;

  // Scan one line at a time. Only spaces and tabs may surround a single
  // signed decimal integer. Empty, multi-token, and malformed lines are skipped.
  for (let position = 0; position <= text.length; position += 1) {
    if (position !== text.length && text[position] !== '\n' && text[position] !== '\r') {
      continue;
    }

    let left = lineStart;
    let right = position;
    while (left < right && (text[left] === ' ' || text[left] === '\t')) left += 1;
    while (right > left && (text[right - 1] === ' ' || text[right - 1] === '\t')) right -= 1;

    if (right > left) {
      let cursor = left;
      let negative = false;
      if (text[cursor] === '-' || text[cursor] === '+') {
        negative = text[cursor] === '-';
        cursor += 1;
      }
      const digitStart = cursor;
      let value = 0;
      let valid = true;
      while (cursor < right) {
        const code = text.charCodeAt(cursor);
        if (code < 48 || code > 57) {
          valid = false;
          break;
        }
        value = value * 10 + code - 48;
        cursor += 1;
      }
      if (valid && cursor > digitStart) {
        if (negative) value = -value;
        if (value >= MIN_VALUE && value <= MAX_VALUE) {
          seen[value - MIN_VALUE] = true;
          validLineCount += 1;
        }
      }
    }

    // Treat CRLF as a single line break.
    if (position < text.length && text[position] === '\r' && text[position + 1] === '\n') {
      position += 1;
    }
    lineStart = position + 1;
  }

  // Walking the table in index order produces ascending output without sorting.
  let output = '';
  let uniqueCount = 0;
  for (let index = 0; index < VALUE_COUNT; index += 1) {
    if (seen[index]) {
      output += `${index + MIN_VALUE}\n`;
      uniqueCount += 1;
    }
  }
  fs.writeFileSync(outputFilePath, output, 'utf8');

  const elapsedMilliseconds = performance.now() - start;
  const memoryAfter = process.memoryUsage().heapUsed;
  return {
    validIntegerLines: validLineCount,
    uniqueIntegers: uniqueCount,
    runtimeMilliseconds: elapsedMilliseconds,
    heapChangeBytes: memoryAfter - memoryBefore,
    heapUsedBytes: memoryAfter
  };
}

function processDirectory(inputDirectory, outputDirectory) {
  fs.mkdirSync(outputDirectory, { recursive: true });
  const fileNames = fs.readdirSync(inputDirectory);
  let processedCount = 0;
  for (let index = 0; index < fileNames.length; index += 1) {
    const fileName = fileNames[index];
    if (path.extname(fileName).toLowerCase() !== '.txt') continue;
    const inputPath = path.join(inputDirectory, fileName);
    const outputPath = path.join(outputDirectory, `${fileName}_results.txt`);
    const metrics = processFile(inputPath, outputPath);
    console.log(`${fileName}: ${metrics.uniqueIntegers} unique integers; ` +
      `${metrics.runtimeMilliseconds.toFixed(3)} ms; ` +
      `heap change ${metrics.heapChangeBytes} bytes; ` +
      `heap used ${metrics.heapUsedBytes} bytes`);
    processedCount += 1;
  }
  return processedCount;
}

if (require.main === module) {
  const inputDirectory = process.argv[2] || path.resolve(__dirname, '../../sample_inputs');
  const outputDirectory = process.argv[3] || path.resolve(__dirname, '../../sample_results');
  const processedCount = processDirectory(inputDirectory, outputDirectory);
  console.log(`Processed ${processedCount} input files.`);
}

module.exports = { processFile, processDirectory };


