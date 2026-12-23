# Unique Integers assignment

The implementation is `code/src/UniqueInt.js`. It reads each `.txt` file in `sample_inputs` and writes `<input-name>_results.txt` in `sample_results`.

Run from this directory with Node.js:

```powershell
node .\code\src\UniqueInt.js
```

You can also pass input and output directories:

```powershell
node .\code\src\UniqueInt.js .\sample_inputs .\sample_results
```

The code uses a fixed boolean table for the specified range (-1023 through 1023). It validates each line manually and scans the table in ascending order, without using built-in sorting, sets, or array filtering. Runtime is measured with `performance.now()`. Memory reporting uses Node's `process.memoryUsage().heapUsed` before and after each file; the report includes heap change and post-processing heap use. Runtime and heap readings vary by machine and Node.js version.

`code/src/UniqueInteger.original.js` preserves the supplied starter source for reference; the assignment implementation is in `UniqueInt.js`.
